import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipForward, RotateCcw, X, Award, CheckCircle, XCircle, Flame } from 'lucide-react';

interface StandingRow {
  rank: number;
  userId: string;
  handle: string;
  displayName: string;
  solved: number;
  totalTime: number;
  problems: {
    [key: string]: {
      status: 'accepted' | 'rejected' | 'pending' | 'untouched';
      attempts: number;
      timeMinutes: number;
    };
  };
}

interface FreezeRevealModalProps {
  isOpen: boolean;
  onClose: () => void;
  contestTitle: string;
  initialStandings: StandingRow[];
  problemLabels: string[];
}

export const FreezeRevealModal: React.FC<FreezeRevealModalProps> = ({
  isOpen,
  onClose,
  contestTitle,
  initialStandings,
  problemLabels,
}) => {
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1500);
  const [activeReveal, setActiveReveal] = useState<{
    userIndex: number;
    problemLabel: string;
    isAccepted: boolean;
  } | null>(null);

  // Initialize deep copy of standings
  useEffect(() => {
    if (isOpen) {
      // Simulate pending freeze problems if not present
      const cloned = JSON.parse(JSON.stringify(initialStandings)).map((row: StandingRow, rIdx: number) => {
        // Add realistic pending problem for demonstration if none exist
        const hasPending = Object.values(row.problems).some((p) => p.status === 'pending');
        if (!hasPending && problemLabels.length > 0) {
          const targetProb = problemLabels[rIdx % problemLabels.length];
          if (!row.problems[targetProb] || row.problems[targetProb].status !== 'accepted') {
            row.problems[targetProb] = {
              status: 'pending',
              attempts: 2,
              timeMinutes: 180 + rIdx * 5,
            };
          }
        }
        return row;
      });
      setStandings(cloned);
      setActiveReveal(null);
      setIsPlaying(false);
    }
  }, [isOpen, initialStandings, problemLabels]);

  // Find lowest rank team with any 'pending' problem
  const findNextPending = () => {
    // Search from bottom of the scoreboard up
    for (let i = standings.length - 1; i >= 0; i--) {
      const row = standings[i];
      for (const label of problemLabels) {
        if (row.problems[label]?.status === 'pending') {
          return { rowIndex: i, label };
        }
      }
    }
    return null;
  };

  const stepForward = () => {
    const next = findNextPending();
    if (!next) {
      setIsPlaying(false);
      return false;
    }

    const { rowIndex, label } = next;
    const currentStandings = [...standings];
    const team = { ...currentStandings[rowIndex] };
    const prob = { ...team.problems[label] };

    // Deterministic or high-probability success reveal for dramatic tension
    const isAccepted = (rowIndex + label.charCodeAt(0)) % 2 === 0;

    if (isAccepted) {
      prob.status = 'accepted';
      team.solved += 1;
      team.totalTime += prob.timeMinutes + (prob.attempts - 1) * 20;
    } else {
      prob.status = 'rejected';
    }

    team.problems = { ...team.problems, [label]: prob };
    currentStandings[rowIndex] = team;

    // Re-sort standings by ICPC rules: solved DESC, totalTime ASC
    currentStandings.sort((a, b) => {
      if (b.solved !== a.solved) return b.solved - a.solved;
      return a.totalTime - b.totalTime;
    });

    // Update ranks
    currentStandings.forEach((row, idx) => {
      row.rank = idx + 1;
    });

    setActiveReveal({
      userIndex: rowIndex,
      problemLabel: label,
      isAccepted,
    });

    setStandings(currentStandings);
    return true;
  };

  // Playback timer loop
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        const hasMore = stepForward();
        if (!hasMore) {
          setIsPlaying(false);
        }
      }, speedMs);
    }
    return () => clearInterval(timer);
  }, [isPlaying, standings, speedMs]);

  if (!isOpen) return null;

  const nextPending = findNextPending();
  const isFinished = !nextPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
            <div>
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>ICPC Freeze & Reveal Standings Ceremony</span>
                <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                  LIVE SIMULATOR
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-mono">{contestTitle}</p>
            </div>
          </div>

          {/* Control Bar */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              disabled={isFinished}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition ${
                isPlaying
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Auto Reveal'}</span>
            </button>

            <button
              onClick={stepForward}
              disabled={isFinished || isPlaying}
              className="flex items-center space-x-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg text-xs font-mono font-medium transition"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Step</span>
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                setStandings(JSON.parse(JSON.stringify(initialStandings)));
                setActiveReveal(null);
              }}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              title="Reset Ceremony"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Reveal Alert Banner */}
        {activeReveal && (
          <div
            className={`px-6 py-2.5 text-xs font-mono flex items-center justify-between border-b transition-colors ${
              activeReveal.isAccepted
                ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/80 border-red-500/40 text-red-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              {activeReveal.isAccepted ? (
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400" />
              )}
              <span className="font-bold">
                Problem {activeReveal.problemLabel}: {activeReveal.isAccepted ? 'ACCEPTED! 🎉 Leap in Standings!' : 'REJECTED!'}
              </span>
            </div>
            <span>Remaining Frozen Attempts: {standings.reduce((acc, r) => acc + Object.values(r.problems).filter(p => p.status === 'pending').length, 0)}</span>
          </div>
        )}

        {/* Standings Table with Animation */}
        <div className="flex-1 overflow-auto p-4">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase">
                <th className="py-2.5 px-3 w-12 text-center">Rank</th>
                <th className="py-2.5 px-3">Team / Contestant</th>
                <th className="py-2.5 px-3 text-center">Solved</th>
                <th className="py-2.5 px-3 text-center">Time</th>
                {problemLabels.map((l) => (
                  <th key={l} className="py-2.5 px-3 text-center w-16">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {standings.map((row) => (
                <tr
                  key={row.userId}
                  className={`transition-all duration-500 ${
                    row.rank === 1
                      ? 'bg-amber-500/10 hover:bg-amber-500/15'
                      : 'hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-3 px-3 text-center font-bold">
                    {row.rank === 1 ? '🥇 1' : row.rank === 2 ? '🥈 2' : row.rank === 3 ? '🥉 3' : row.rank}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-white">{row.displayName || row.handle}</div>
                    <div className="text-[11px] text-slate-500">@{row.handle}</div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-emerald-400">
                    {row.solved}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-400">
                    {row.totalTime}
                  </td>
                  {problemLabels.map((label) => {
                    const prob = row.problems[label];
                    if (!prob || prob.status === 'untouched') {
                      return <td key={label} className="py-3 px-3 text-center text-slate-700">-</td>;
                    }
                    if (prob.status === 'pending') {
                      return (
                        <td key={label} className="py-3 px-3 text-center">
                          <span className="inline-block bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-bold animate-pulse">
                            ? ({prob.attempts})
                          </span>
                        </td>
                      );
                    }
                    if (prob.status === 'accepted') {
                      return (
                        <td key={label} className="py-3 px-3 text-center">
                          <span className="inline-block bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                            +{prob.attempts > 1 ? prob.attempts - 1 : ''}
                          </span>
                        </td>
                      );
                    }
                    return (
                      <td key={label} className="py-3 px-3 text-center">
                        <span className="inline-block bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded font-bold">
                          -{prob.attempts}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>{isFinished ? '🏆 Ceremony Concluded - Final Standings Locked!' : 'Ceremony In Progress...'}</span>
          <div className="flex items-center space-x-2">
            <span>Speed:</span>
            {[2000, 1200, 600].map((s) => (
              <button
                key={s}
                onClick={() => setSpeedMs(s)}
                className={`px-2 py-0.5 rounded ${speedMs === s ? 'bg-sky-600 text-white font-bold' : 'bg-slate-800 hover:bg-slate-700'}`}
              >
                {s === 2000 ? '1x' : s === 1200 ? '2x' : '3x'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
