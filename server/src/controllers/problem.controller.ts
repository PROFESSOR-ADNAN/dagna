import { Request, Response, NextFunction } from 'express';
import { Problem } from '../models/Problem.js';
import { ProblemVersion } from '../models/ProblemVersion.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { ProblemCreateSchema } from '@dagna/shared';
import { SandboxService } from '../services/sandbox.service.js';

export class ProblemController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tag, difficulty, search, cursor, limit = 20 } = req.query;

      const query: Record<string, unknown> = {
        visibility: 'public',
      };

      if (tag) {
        query.tags = tag;
      }

      if (difficulty) {
        query.difficulty = Number(difficulty);
      }

      if (search) {
        query.title = { $regex: String(search), $options: 'i' };
      }

      if (cursor) {
        query._id = { $gt: cursor };
      }

      const pageSize = Math.min(Number(limit), 100);
      const problems = await Problem.find(query)
        .populate('authorId', 'handle displayName')
        .sort({ _id: 1 })
        .limit(pageSize + 1);

      const hasMore = problems.length > pageSize;
      const results = hasMore ? problems.slice(0, pageSize) : problems;
      const nextCursor = hasMore ? results[results.length - 1]._id : null;

      res.status(200).json({
        success: true,
        problems: results,
        nextCursor,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params;
      const problem = await Problem.findOne({ slug }).populate('authorId', 'handle displayName');

      if (!problem) {
        throw new AppError('Problem not found', 404);
      }

      let version = null;
      if (problem.currentVersionId) {
        version = await ProblemVersion.findById(problem.currentVersionId);
      }

      // Security check: NEVER return tests array or hidden input/answer hashes to browser!
      res.status(200).json({
        success: true,
        problem: {
          id: problem._id,
          slug: problem.slug,
          title: problem.title,
          tags: problem.tags,
          difficulty: problem.difficulty,
          author: problem.authorId,
          source: problem.source,
          license: problem.license,
          statements: version?.statements || {},
          samples: version?.samples || [],
          limits: version?.limits || { cpuTimeMs: 1000, memoryLimitMB: 256 },
          scoringMode: version?.scoring?.mode || 'icpc',
          editorial: version?.editorial || null,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = ProblemCreateSchema.parse(req.body);

      const problem = await Problem.create({
        ...validated,
        authorId: req.userId,
      });

      res.status(201).json({ success: true, problem });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Automated Testcase Generator for Problem Setters (Feature 14)
   * Runs a generator script to create random tests, runs a reference solution to produce expected outputs,
   * and appends them to the ProblemVersion.
   */
  static async generateTests(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const {
        generatorSource,
        generatorLanguage = 'python',
        solutionSource,
        solutionLanguage = 'python',
        count = 3,
      } = req.body;

      if (!generatorSource || !solutionSource) {
        throw new AppError('Both generatorSource and solutionSource are required', 400);
      }

      const problem = await Problem.findById(id);
      if (!problem) {
        throw new AppError('Problem not found', 404);
      }

      if (!problem.currentVersionId) {
        throw new AppError('Problem has no published version', 400);
      }

      const version = await ProblemVersion.findById(problem.currentVersionId);
      if (!version) {
        throw new AppError('Problem version not found', 404);
      }

      const generatedCases: Array<{ input: string; output: string }> = [];
      const testLimit = Math.min(Math.max(1, Number(count) || 3), 10);

      for (let i = 0; i < testLimit; i++) {
        // Run generator with index as seed
        const genRun = await SandboxService.runCode({
          language: generatorLanguage,
          source: generatorSource,
          stdin: `${i + 1}`,
          cpuLimitMs: 3000,
        });

        if (genRun.verdict !== 'AC') {
          throw new AppError(`Generator failed on iteration ${i + 1}: ${genRun.stderr || 'Runtime error'}`, 400);
        }

        const inputData = genRun.stdout.trim();

        // Run solution against generated input
        const solRun = await SandboxService.runCode({
          language: solutionLanguage,
          source: solutionSource,
          stdin: inputData,
          cpuLimitMs: 3000,
        });

        if (solRun.verdict !== 'AC') {
          throw new AppError(`Reference solution failed on generated test ${i + 1}: ${solRun.stderr || 'Runtime error'}`, 400);
        }

        generatedCases.push({
          input: inputData,
          output: solRun.stdout.trim(),
        });
      }

      // Add to problem version samples or test suite
      for (const tc of generatedCases) {
        version.samples.push({
          input: tc.input,
          output: tc.output,
          explanation: 'Auto-generated stress test case',
        });
      }
      await version.save();

      res.status(200).json({
        success: true,
        message: `Successfully generated and saved ${generatedCases.length} testcases`,
        generatedCount: generatedCases.length,
        testcases: generatedCases,
      });
    } catch (err) {
      next(err);
    }
  }
}
