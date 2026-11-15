import React from 'react';
import { CheckCircle2, XCircle, Copy, AlertTriangle } from 'lucide-react';

interface TestcaseDiffViewerProps {
  expected: string;
  actual: string;
  input?: string;
  testIndex?: number;
}

export const TestcaseDiffViewer: React.FC<TestcaseDiffViewerProps> = ({
  expected,
  actual,
  input,
  testIndex,
}) => {
  const expectedLines = expected.split('\n');
  const actualLines = actual.split('\n');
  const maxLines = Math.max(expectedLines.length, actualLines.length);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const isMatch = expected.trim() === actual.trim();

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden my-4 shadow-xl">
      <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {isMatch ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <XCircle className="w-4 h-4 text-red-400" />
          )}
          <span className="text-xs font-bold font-mono text-white">
            {testIndex !== undefined ? `Testcase #${testIndex} Evaluation Diff` : 'Output Comparison'}
          </span>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
              isMatch
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-red-500/20 text-red-300 border border-red-500/30'
            }`}
          >
            {isMatch ? 'MATCH (AC)' : 'DIFFERENCE DETECTED (WA)'}
          </span>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-slate-400 font-mono">
          <span>Expected {expectedLines.length} line(s)</span>
          <span>•</span>
          <span>Actual {actualLines.length} line(s)</span>
        </div>
      </div>

      {input && (
        <div className="border-b border-slate-800/80 p-3 bg-slate-900/40">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
            <span>Input (stdin):</span>
            <button
              onClick={() => copyToClipboard(input)}
              className="hover:text-white flex items-center space-x-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="text-xs font-mono text-slate-300 bg-slate-950 p-2 rounded border border-slate-800/50 max-h-32 overflow-auto">
            {input}
          </pre>
        </div>
      )}

      {/* Side-by-Side Diff Comparison Grid */}
      <div className="grid grid-cols-2 divide-x divide-slate-800 text-xs font-mono">
        {/* Expected Output Column */}
        <div className="p-3 bg-slate-950/60">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-2 font-semibold text-emerald-400">
            <span>Expected Output</span>
            <button
              onClick={() => copyToClipboard(expected)}
              className="text-slate-400 hover:text-white flex items-center space-x-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>
          <div className="space-y-0.5 max-h-64 overflow-y-auto">
            {Array.from({ length: maxLines }).map((_, idx) => {
              const line = expectedLines[idx];
              const match = line !== undefined && line === actualLines[idx];
              return (
                <div
                  key={idx}
                  className={`flex px-2 py-0.5 rounded ${
                    line === undefined
                      ? 'text-slate-700'
                      : match
                      ? 'text-slate-300 bg-emerald-950/10'
                      : 'text-emerald-300 bg-emerald-950/40 border-l-2 border-emerald-500'
                  }`}
                >
                  <span className="w-6 text-slate-600 select-none mr-2">{idx + 1}</span>
                  <span className="break-all whitespace-pre-wrap">{line ?? ' '}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actual Output Column */}
        <div className="p-3 bg-slate-950/60">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-2 font-semibold text-red-400">
            <span>Your Program Output</span>
            <button
              onClick={() => copyToClipboard(actual)}
              className="text-slate-400 hover:text-white flex items-center space-x-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>
          <div className="space-y-0.5 max-h-64 overflow-y-auto">
            {Array.from({ length: maxLines }).map((_, idx) => {
              const line = actualLines[idx];
              const match = line !== undefined && line === expectedLines[idx];
              return (
                <div
                  key={idx}
                  className={`flex px-2 py-0.5 rounded ${
                    line === undefined
                      ? 'text-slate-700'
                      : match
                      ? 'text-slate-300 bg-emerald-950/10'
                      : 'text-red-300 bg-red-950/40 border-l-2 border-red-500 font-medium'
                  }`}
                >
                  <span className="w-6 text-slate-600 select-none mr-2">{idx + 1}</span>
                  <span className="break-all whitespace-pre-wrap">{line ?? ' '}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
