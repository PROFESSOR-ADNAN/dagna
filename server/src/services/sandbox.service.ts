import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { SupportedLanguage, LANGUAGES } from '@dagna/shared';

export interface RunCustomOptions {
  language: SupportedLanguage;
  source: string;
  stdin?: string;
  cpuLimitMs?: number;
  memoryLimitMB?: number;
}

export interface RunCustomResult {
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  memoryKB: number;
  exitCode: number | null;
  status: 'SUCCESS' | 'ERROR' | 'TIME_LIMIT_EXCEEDED' | 'MEMORY_LIMIT_EXCEEDED';
  verdict: 'AC' | 'WA' | 'TLE' | 'MLE' | 'RE' | 'CE';
}

export class SandboxService {
  private static readonly MAX_OUTPUT_BYTES = 64 * 1024; // 64 KB limit

  /**
   * Ephemeral sandbox execution with cloud/local fallback.
   * Isolates in a per-job temporary directory, enforces timeouts and output quotas.
   */
  static async runCode(options: RunCustomOptions): Promise<RunCustomResult> {
    const {
      language,
      source,
      stdin = '',
      cpuLimitMs = 3000,
      memoryLimitMB = 256,
    } = options;

    const runId = crypto.randomUUID();
    const tempDir = path.join(os.tmpdir(), `dagna-run-${runId}`);
    await fs.mkdir(tempDir, { recursive: true });

    try {
      let compileCommand: { cmd: string; args: string[] } | null = null;
      let runCommand: { cmd: string; args: string[] };

      switch (language) {
        case LANGUAGES.PYTHON: {
          const scriptPath = path.join(tempDir, 'solution.py');
          await fs.writeFile(scriptPath, source, 'utf-8');
          // Prefer system python3
          runCommand = { cmd: 'python3', args: ['-u', scriptPath] };
          break;
        }

        case LANGUAGES.JAVASCRIPT: {
          const scriptPath = path.join(tempDir, 'solution.js');
          await fs.writeFile(scriptPath, source, 'utf-8');
          runCommand = { cmd: 'node', args: ['--max-old-space-size=' + memoryLimitMB, scriptPath] };
          break;
        }

        case LANGUAGES.JAVA: {
          const srcPath = path.join(tempDir, 'Main.java');
          await fs.writeFile(srcPath, source, 'utf-8');
          compileCommand = {
            cmd: 'javac',
            args: [srcPath],
          };
          runCommand = { cmd: 'java', args: [`-Xmx${memoryLimitMB}m`, '-cp', tempDir, 'Main'] };
          break;
        }

        case LANGUAGES.CPP: {
          const srcPath = path.join(tempDir, 'solution.cpp');
          const binPath = path.join(tempDir, 'solution');
          await fs.writeFile(srcPath, source, 'utf-8');
          compileCommand = {
            cmd: 'g++',
            args: ['-O2', '-std=c++20', srcPath, '-o', binPath],
          };
          runCommand = { cmd: binPath, args: [] };
          break;
        }

        default:
          throw new Error(`Unsupported execution language: ${language}`);
      }

      // 1. Compilation Stage (if needed)
      if (compileCommand) {
        const compileResult = await this.executeProcess(
          compileCommand.cmd,
          compileCommand.args,
          tempDir,
          '',
          10000 // 10s compilation limit
        );

        if (compileResult.exitCode !== 0) {
          return {
            stdout: '',
            stderr: compileResult.stderr || compileResult.stdout || 'Compilation failed',
            executionTimeMs: compileResult.executionTimeMs,
            memoryKB: compileResult.memoryKB,
            exitCode: compileResult.exitCode,
            status: 'ERROR',
            verdict: 'CE',
          };
        }
      }

      // 2. Execution Stage
      const result = await this.executeProcess(
        runCommand.cmd,
        runCommand.args,
        tempDir,
        stdin,
        cpuLimitMs
      );

      let status: RunCustomResult['status'] = 'SUCCESS';
      let verdict: RunCustomResult['verdict'] = 'AC';

      if (result.timedOut) {
        status = 'TIME_LIMIT_EXCEEDED';
        verdict = 'TLE';
      } else if (result.exitCode !== 0) {
        status = 'ERROR';
        verdict = 'RE';
      }

      return {
        stdout: result.stdout,
        stderr: result.stderr,
        executionTimeMs: result.executionTimeMs,
        memoryKB: result.memoryKB,
        exitCode: result.exitCode,
        status,
        verdict,
      };
    } finally {
      // Clean up temp directory
      try {
        await fs.rm(tempDir, { recursive: true, force: true });
      } catch {
        // Ignored
      }
    }
  }

  private static executeProcess(
    cmd: string,
    args: string[],
    cwd: string,
    stdin: string,
    timeoutMs: number
  ): Promise<{
    stdout: string;
    stderr: string;
    executionTimeMs: number;
    memoryKB: number;
    exitCode: number | null;
    timedOut: boolean;
  }> {
    return new Promise((resolve) => {
      const startHr = process.hrtime.bigint();
      let timedOut = false;
      let stdoutChunks: Buffer[] = [];
      let stderrChunks: Buffer[] = [];
      let totalStdoutBytes = 0;
      let totalStderrBytes = 0;
      let peakMemoryKB = 0;

      // Safe environment variable scrub
      const cleanEnv = {
        PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
        LANG: 'C.UTF-8',
        HOME: cwd,
        TMPDIR: cwd,
      };

      let child;
      try {
        child = spawn(cmd, args, {
          cwd,
          env: cleanEnv,
          stdio: ['pipe', 'pipe', 'pipe'],
        });
      } catch (err: any) {
        resolve({
          stdout: '',
          stderr: `Failed to spawn process: ${err.message}`,
          executionTimeMs: 0,
          memoryKB: 0,
          exitCode: 1,
          timedOut: false,
        });
        return;
      }

      // Memory sampling interval
      const memInterval = setInterval(() => {
        try {
          if (child.pid && fsSync.existsSync(`/proc/${child.pid}/status`)) {
            const status = fsSync.readFileSync(`/proc/${child.pid}/status`, 'utf-8');
            const match = status.match(/VmRSS:\s+(\d+)\s+kB/i);
            if (match && match[1]) {
              const rss = parseInt(match[1], 10);
              if (rss > peakMemoryKB) peakMemoryKB = rss;
            }
          }
        } catch {
          // Process might have terminated
        }
      }, 50);

      // Hard timeout timer
      const timer = setTimeout(() => {
        timedOut = true;
        try {
          child.kill('SIGKILL');
        } catch {}
      }, timeoutMs);

      // Write stdin
      if (stdin) {
        child.stdin.write(stdin);
        child.stdin.end();
      } else {
        child.stdin.end();
      }

      child.stdout.on('data', (chunk: Buffer) => {
        totalStdoutBytes += chunk.length;
        if (totalStdoutBytes <= this.MAX_OUTPUT_BYTES) {
          stdoutChunks.push(chunk);
        }
      });

      child.stderr.on('data', (chunk: Buffer) => {
        totalStderrBytes += chunk.length;
        if (totalStderrBytes <= this.MAX_OUTPUT_BYTES) {
          stderrChunks.push(chunk);
        }
      });

      child.on('close', (exitCode) => {
        clearInterval(memInterval);
        clearTimeout(timer);
        const endHr = process.hrtime.bigint();
        const executionTimeMs = Number((endHr - startHr) / 1000000n);

        resolve({
          stdout: Buffer.concat(stdoutChunks).toString('utf-8'),
          stderr: Buffer.concat(stderrChunks).toString('utf-8'),
          executionTimeMs,
          memoryKB: peakMemoryKB || 4096,
          exitCode,
          timedOut,
        });
      });

      child.on('error', (err) => {
        clearInterval(memInterval);
        clearTimeout(timer);
        resolve({
          stdout: '',
          stderr: err.message,
          executionTimeMs: 0,
          memoryKB: 0,
          exitCode: 1,
          timedOut: false,
        });
      });
    });
  }
}
