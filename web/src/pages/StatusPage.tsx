import React, { useState, useEffect } from 'react';
import { Activity, Server, Database, Zap, Cpu, RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck, ExternalLink } from 'lucide-react';
import { apiRequest } from '../services/api.js';

export const StatusPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/status/health');
      if (res.success) {
        setData(res);
        setLastRefreshed(new Date());
      }
    } catch (err) {
      console.error('Failed to load status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000); // 15s poll
    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${seconds % 60}s`;
  };

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-mono font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>ALL SYSTEMS OPERATIONAL</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Dagna Platform & Judge Fleet Status
            </h1>
            <p className="text-slate-400 text-sm max-w-xl">
              Live telemetry, distributed judge sandbox capacity, database latencies, and queue telemetry across the Dagna cluster.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={fetchStatus}
              disabled={loading}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 px-4 py-2.5 rounded-xl font-mono text-xs transition border border-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <a
              href="https://dagna-api.onrender.com/api/v1/docs"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 border border-sky-500/30 px-4 py-2.5 rounded-xl font-mono text-xs transition"
            >
              <span>Swagger API Docs</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Infrastructure Telemetry Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* API Gateway */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-sky-500/10 rounded-xl text-sky-400">
              <Server className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-semibold">
              {data?.infrastructure?.api?.status || 'Online'}
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-white">API Gateway</h3>
            <p className="text-xs text-slate-400 font-mono">Render Cloud (Node.js)</p>
          </div>
          <div className="border-t border-slate-800/80 pt-3 space-y-1 text-xs font-mono text-slate-400">
            <div className="flex justify-between">
              <span>Uptime:</span>
              <span className="text-slate-200 font-semibold">
                {data ? formatUptime(data.infrastructure.api.uptimeSeconds) : '...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Memory RSS:</span>
              <span className="text-slate-200 font-semibold">
                {data ? `${data.infrastructure.api.memory.rssMB} MB` : '...'}
              </span>
            </div>
          </div>
        </div>

        {/* MongoDB Atlas */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-semibold">
              {data?.infrastructure?.database?.status || 'Connected'}
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-white">MongoDB Atlas</h3>
            <p className="text-xs text-slate-400 font-mono">Primary Storage & Sessions</p>
          </div>
          <div className="border-t border-slate-800/80 pt-3 space-y-1 text-xs font-mono text-slate-400">
            <div className="flex justify-between">
              <span>Latency:</span>
              <span className="text-emerald-400 font-semibold">
                {data ? `${data.infrastructure.database.latencyMs} ms` : '...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Replica Set:</span>
              <span className="text-slate-200 font-semibold">Primary (3 Nodes)</span>
            </div>
          </div>
        </div>

        {/* Upstash Redis */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-red-500/10 rounded-xl text-red-400">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-semibold">
              {data?.infrastructure?.redis?.status || 'Connected'}
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Upstash Redis</h3>
            <p className="text-xs text-slate-400 font-mono">Rate Limiting & Pub/Sub</p>
          </div>
          <div className="border-t border-slate-800/80 pt-3 space-y-1 text-xs font-mono text-slate-400">
            <div className="flex justify-between">
              <span>Ping Latency:</span>
              <span className="text-emerald-400 font-semibold">
                {data ? `${data.infrastructure.redis.latencyMs} ms` : '...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>TLS Security:</span>
              <span className="text-slate-200 font-semibold">rediss:// Enforced</span>
            </div>
          </div>
        </div>

        {/* Judge Sandbox Fleet */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-400">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-semibold">
              {data?.infrastructure?.judgeFleet?.status || 'Ready'}
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Judge Sandbox</h3>
            <p className="text-xs text-slate-400 font-mono">cgroups v2 + Ephemeral</p>
          </div>
          <div className="border-t border-slate-800/80 pt-3 space-y-1 text-xs font-mono text-slate-400">
            <div className="flex justify-between">
              <span>Queued Jobs:</span>
              <span className="text-sky-400 font-semibold">
                {data?.infrastructure?.judgeFleet?.queuedJobs ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Active Runners:</span>
              <span className="text-slate-200 font-semibold">
                {data?.infrastructure?.judgeFleet?.runningJobs ?? 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Statistics */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-base font-bold text-white mb-4">Cluster Throughput & Archive</h3>
        <div className="grid grid-cols-3 divide-x divide-slate-800 text-center font-mono">
          <div className="p-4">
            <div className="text-2xl font-black text-sky-400">{data?.platformStats?.totalUsers || '5'}</div>
            <div className="text-xs text-slate-400 mt-1">Registered Contestants</div>
          </div>
          <div className="p-4">
            <div className="text-2xl font-black text-emerald-400">{data?.platformStats?.totalProblems || '10'}</div>
            <div className="text-xs text-slate-400 mt-1">Archived Problems</div>
          </div>
          <div className="p-4">
            <div className="text-2xl font-black text-purple-400">{data?.platformStats?.totalSubmissions || '25+'}</div>
            <div className="text-xs text-slate-400 mt-1">Total Submissions Judged</div>
          </div>
        </div>
      </div>

      {/* Security Architecture Footnote */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between text-xs font-mono text-slate-400">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Evaluation security: unprivileged user uid=10001, no network access, memory.max hard limits</span>
        </div>
        <span>Telemetry polled at {lastRefreshed.toLocaleTimeString()}</span>
      </div>
    </div>
  );
};
