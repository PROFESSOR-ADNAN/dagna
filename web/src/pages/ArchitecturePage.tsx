import React, { useState } from 'react';
import { ShieldCheck, Cpu, Database, Zap, Lock, Network, Terminal, CheckCircle2, AlertOctagon } from 'lucide-react';

export const ArchitecturePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sandbox' | 'fintech' | 'dataflow' | 'concurrency'>('sandbox');

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-8">
      {/* Hero Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 px-3 py-1 rounded-full text-xs font-mono font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>SYSTEM DESIGN & SECURITY ARCHITECTURE</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            High-Concurrency Online Judge & Threat Model
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Dagna combines low-overhead Linux kernel sandboxing (cgroups v2, process hygiene, strict CPU/memory fences) with an asynchronous distributed queue architecture and secure Ethiopian FinTech integration.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-2 mt-6 border-t border-slate-800 pt-6">
          {[
            { id: 'sandbox', label: 'Kernel Sandboxing & Threat Model', icon: Lock },
            { id: 'dataflow', label: 'Distributed Data Flow', icon: Network },
            { id: 'fintech', label: 'Chapa FinTech & SMS OTP', icon: Zap },
            { id: 'concurrency', label: 'Concurrency & Scoreboard', icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Kernel Sandboxing */}
      {activeTab === 'sandbox' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="p-3 bg-red-500/10 text-red-400 rounded-xl w-fit">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Fork Bomb Prevention</h3>
              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                Enforced via cgroups v2 <code>pids.max = 64</code>. Any attempt to recursively spawn threads or processes is immediately terminated by the kernel with EAGAIN.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Memory Exhaustion Fence</h3>
              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                <code>memory.max</code> sets a strict hard ceiling per problem (e.g. 256 MB). <code>memory.swap.max = 0</code> prevents disk swapping attacks. Kernel triggers immediate OOM killer.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl w-fit">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Environment Hygiene</h3>
              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                All host environment variables (AWS, Mongo URIs, JWT secrets) are stripped. Code executes in isolated ephemeral scratch directories under non-root unprivileged UIDs.
              </p>
            </div>
          </div>

          {/* Interactive Code / Config Snippet */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-sky-400">
                judge/src/sandbox/cgroup.ts — Kernel Limits Implementation
              </span>
              <span className="text-xs font-mono text-slate-500">cgroups v2</span>
            </div>
            <pre className="p-5 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
{`// 1. Memory limit (bytes) and disable swap completely to prevent page thrashing
const memBytes = limits.memoryLimitMB * 1024 * 1024;
fs.writeFileSync(path.join(this.jobPath, 'memory.max'), \`\${memBytes}\\n\`);
fs.writeFileSync(path.join(this.jobPath, 'memory.swap.max'), '0\\n');

// 2. Fork bomb limit (pids max)
const pids = limits.pidsMax || 64;
fs.writeFileSync(path.join(this.jobPath, 'pids.max'), \`\${pids}\\n\`);

// 3. Attach untrusted child process to isolated cgroup subtree
fs.writeFileSync(path.join(this.jobPath, 'cgroup.procs'), \`\${child.pid}\\n\`);`}
            </pre>
          </div>
        </div>
      )}

      {/* Tab 2: Distributed Data Flow */}
      {activeTab === 'dataflow' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">End-to-End Evaluation Lifecycle</h3>
            <div className="grid md:grid-cols-4 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-sky-400 font-bold block">1. Ingestion</span>
                <p className="text-slate-400">
                  Client submits solution with clientSubmissionId idempotency key. Fast validation via Zod schemas.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-emerald-400 font-bold block">2. Durable Queue</span>
                <p className="text-slate-400">
                  Transaction writes Submission and JudgeJob with contest priority scheduling into MongoDB/Redis.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-purple-400 font-bold block">3. Fleet Execution</span>
                <p className="text-slate-400">
                  Judge Node leases job with heartbeat lease fence. Tests compiled and executed against isolated cgroup.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-amber-400 font-bold block">4. Live Broadcast</span>
                <p className="text-slate-400">
                  Verdict stored, contest scoreboard incrementally patched, and SSE broadcasts updates to all active browsers.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: FinTech */}
      {activeTab === 'fintech' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                <Zap className="w-4 h-4" />
                <span>Chapa Payment Gateway & Webhook Signature</span>
              </div>
              <p className="text-xs text-slate-300 font-mono leading-relaxed">
                Every webhook from Chapa is validated using HMAC-SHA256 signature verification over the raw incoming payload, preventing replay and forgery attacks with timing-safe string comparison.
              </p>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400">
                <code>hash = crypto.createHmac('sha256', CHAPA_SECRET).update(rawBody).digest('hex')</code>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                <span>AfroMessage Ethiopian SMS & Gmail SMTP</span>
              </div>
              <p className="text-xs text-slate-300 font-mono leading-relaxed">
                6-digit numeric OTP generation with 10-minute TTL and cryptographically secure random bytes. Auto-normalizes Ethiopian phone numbers from <code>09...</code> / <code>07...</code> to international <code>+2519...</code>.
              </p>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400">
                <code>afromessage.com/api/send + TLS 465 nodemailer dispatch</code>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Concurrency */}
      {activeTab === 'concurrency' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h3 className="text-base font-bold text-white">ICPC / Codeforces Scoreboard & ELO Rating System</h3>
          <p className="text-xs text-slate-300 font-mono leading-relaxed">
            Standings use incremental in-memory aggregation with Redis caching. The freeze mechanism shields problem solutions during the last hour of competition, resolved seamlessly by the Freeze-and-Reveal simulator.
          </p>
          <div className="grid md:grid-cols-3 gap-4 text-xs font-mono pt-2">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">PENALTY FORMULA</span>
              <span className="text-white font-bold">Time + (Attempts - 1) × 20m</span>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">RATING ALGORITHM</span>
              <span className="text-white font-bold">Codeforces Log-logistic ELO</span>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">PLAGIARISM CHECK</span>
              <span className="text-white font-bold">MOSS-style Winnowing</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
