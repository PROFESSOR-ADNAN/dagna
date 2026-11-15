import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Clock, AlertTriangle, ExternalLink, X } from 'lucide-react';

export interface ToastSubmission {
  id: string;
  problemTitle?: string;
  verdict: 'AC' | 'WA' | 'TLE' | 'MLE' | 'RE' | 'CE';
  timeMs?: number;
  memoryKB?: number;
  language?: string;
}

export const SubmissionToast: React.FC = () => {
  const [activeToast, setActiveToast] = useState<ToastSubmission | null>(null);

  useEffect(() => {
    // Listen for custom dispatch events or SSE stream
    const handleVerdictEvent = (event: CustomEvent<ToastSubmission>) => {
      setActiveToast(event.detail);
      setTimeout(() => {
        setActiveToast((prev) => (prev?.id === event.detail.id ? null : prev));
      }, 6000);
    };

    window.addEventListener('dagna:submission-verdict' as any, handleVerdictEvent);
    return () => window.removeEventListener('dagna:submission-verdict' as any, handleVerdictEvent);
  }, []);

  if (!activeToast) return null;

  const isAC = activeToast.verdict === 'AC';
  const isWA = activeToast.verdict === 'WA';
  const isTLE = activeToast.verdict === 'TLE';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-4 shadow-2xl backdrop-blur-lg flex items-start space-x-3">
        <div className="mt-0.5">
          {isAC && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          {isWA && <XCircle className="w-5 h-5 text-red-400" />}
          {isTLE && <Clock className="w-5 h-5 text-amber-400" />}
          {!isAC && !isWA && !isTLE && <AlertTriangle className="w-5 h-5 text-purple-400" />}
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                isAC
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : isWA
                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {activeToast.verdict === 'AC' ? 'ACCEPTED (AC)' : activeToast.verdict}
            </span>
            <button
              onClick={() => setActiveToast(null)}
              className="text-slate-500 hover:text-slate-300 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs font-medium text-white truncate">
            {activeToast.problemTitle || 'Submission Evaluated'}
          </p>

          <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-mono">
            {activeToast.timeMs !== undefined && <span>{activeToast.timeMs} ms</span>}
            {activeToast.memoryKB !== undefined && (
              <span>{Math.round(activeToast.memoryKB / 1024)} MB</span>
            )}
            {activeToast.language && <span className="uppercase">{activeToast.language}</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export function triggerSubmissionToast(sub: ToastSubmission) {
  window.dispatchEvent(
    new CustomEvent('dagna:submission-verdict', { detail: sub })
  );
}
