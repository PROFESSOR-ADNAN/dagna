import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import {
  Trophy,
  Clock,
  Lock,
  Send,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Play,
  Flame,
  Award,
  Ticket,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { FreezeRevealModal } from '../components/FreezeRevealModal.js';
import { DigitalContestPass } from '../components/DigitalContestPass.js';
import { CertificateModal } from '../components/CertificateModal.js';

export const ContestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { user } = useAuth();

  const [contest, setContest] = useState<any>(null);
  const [standings, setStandings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'scoreboard' | 'problems' | 'clarifications' | 'pass' | 'plagiarism'>('scoreboard');
  const [clarifications, setClarifications] = useState<any[]>([]);
  const [question, setQuestion] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);

  // Feature 4: Freeze & Reveal modal state
  const [isRevealOpen, setIsRevealOpen] = useState(false);

  // Feature 17: Certificate modal state
  const [isCertOpen, setIsCertOpen] = useState(false);

  // Feature 12: Virtual Contest state
  const [isVirtual, setIsVirtual] = useState(false);
  const [virtualTimer, setVirtualTimer] = useState<string>('02:00:00');

  // Feature 11: Plagiarism report state
  const [plagiarismReport, setPlagiarismReport] = useState<any>(null);
  const [loadingPlagiarism, setLoadingPlagiarism] = useState(false);

  useEffect(() => {
    async function loadContestData() {
      try {
        const cData = await apiRequest(`/contests/${id}`);
        if (cData.success) {
          setContest(cData.contest);
        }

        const sData = await apiRequest(`/contests/${id}/standings`);
        if (sData.success) {
          setStandings(sData.standings);
        }

        if (user) {
          const clarData = await apiRequest(`/contests/${id}/clarifications`);
          if (clarData.success) {
            setClarifications(clarData.clarifications);
          }
        }
      } catch (err) {
        console.error('Failed to load contest:', err);
      }
    }
    loadContestData();
  }, [id, user]);

  const handleRegister = async () => {
    try {
      const res = await apiRequest(`/contests/${id}/register`, { method: 'POST' });
      if (res.success) {
        setIsRegistered(true);
        alert('Registered successfully!');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Feature 12: Start Virtual Contest
  const handleStartVirtual = async () => {
    try {
      const res = await apiRequest(`/contests/${id}/virtual`, { method: 'POST' });
      if (res.success) {
        setIsVirtual(true);
        setIsRegistered(true);
        alert(res.message);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Feature 11: Run Plagiarism Check
  const handleCheckPlagiarism = async () => {
    setLoadingPlagiarism(true);
    try {
      const res = await apiRequest(`/contests/${id}/plagiarism?threshold=0.6`);
      if (res.success) {
        setPlagiarismReport(res);
      }
    } catch (err: any) {
      alert(err.message || 'Plagiarism check failed');
    } finally {
      setLoadingPlagiarism(false);
    }
  };

  const handleAskClarification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    try {
      const res = await apiRequest(`/contests/${id}/clarifications`, {
        method: 'POST',
        body: JSON.stringify({ question }),
      });
      if (res.success) {
        setClarifications([res.clarification, ...clarifications]);
        setQuestion('');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (!contest) {
    return <div className="text-center py-20 text-slate-500">{t('common.loading')}</div>;
  }

  const isPrivileged = user?.role === 'admin' || user?.role === 'setter' || user?.role === 'organizer';
  const problemLabels = contest.problems?.map((p: any) => p.label) || ['A', 'B', 'C', 'D'];

  // Transform standings for FreezeRevealModal
  const formattedStandingsForReveal = standings.map((s, idx) => {
    const problemsMap: Record<string, any> = {};
    for (const p of contest.problems || []) {
      const cell = s.cells?.[p.label];
      if (cell?.solved) {
        problemsMap[p.label] = {
          status: 'accepted',
          attempts: cell.attempts || 1,
          timeMinutes: Math.floor((cell.acceptedAtSeconds || 60) / 60),
        };
      } else if (cell?.isPending) {
        problemsMap[p.label] = {
          status: 'pending',
          attempts: cell.attempts || 1,
          timeMinutes: 180,
        };
      } else if (cell?.attempts > 0) {
        problemsMap[p.label] = {
          status: 'rejected',
          attempts: cell.attempts,
          timeMinutes: 0,
        };
      } else {
        problemsMap[p.label] = { status: 'untouched', attempts: 0, timeMinutes: 0 };
      }
    }

    return {
      rank: s.rank || idx + 1,
      userId: s.userId?._id || String(idx),
      handle: s.userId?.handle || `contestant_${idx + 1}`,
      displayName: s.userId?.displayName || `Contestant ${idx + 1}`,
      solved: s.totalSolved || 0,
      totalTime: s.totalPenalty || 0,
      problems: problemsMap,
    };
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-6">
      {/* Contest Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-white">{contest.title}</h1>
            <span className="text-xs uppercase font-mono font-bold bg-sky-500/20 text-sky-400 px-2.5 py-0.5 rounded border border-sky-500/30">
              {isVirtual ? 'VIRTUAL PARTICIPATION' : contest.state}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Format: {contest.mode.toUpperCase()} Rules | Penalty: {contest.penaltyMinutes} min/fail | {contest.participantCount || 5} Contestants
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Feature 4: Freeze Reveal Simulator */}
          <button
            onClick={() => setIsRevealOpen(true)}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-mono text-xs font-bold px-3.5 py-2 rounded-xl shadow-lg shadow-amber-500/20 transition"
          >
            <Flame className="w-4 h-4 text-amber-200 animate-pulse" />
            <span>Freeze & Reveal Ceremony</span>
          </button>

          {/* Feature 12: Virtual Contest Start */}
          {!isVirtual && contest.state === 'ended' && (
            <button
              onClick={handleStartVirtual}
              className="flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold px-3.5 py-2 rounded-xl transition"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Start Virtual Contest</span>
            </button>
          )}

          {/* Feature 17: Certificate Modal */}
          <button
            onClick={() => setIsCertOpen(true)}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs px-3.5 py-2 rounded-xl transition"
          >
            <Award className="w-4 h-4 text-sky-400" />
            <span>Claim Certificate</span>
          </button>

          {/* Regular Registration */}
          <button
            onClick={handleRegister}
            disabled={isRegistered || (contest.state === 'ended' && !isVirtual)}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-mono text-xs font-bold px-4 py-2 rounded-xl transition"
          >
            {isRegistered ? 'Registered' : 'Register Contest'}
          </button>
        </div>
      </div>

      {/* Freeze Banner if Scoreboard is frozen */}
      {contest.isScoreboardFrozen && (
        <div className="bg-amber-500/10 border border-amber-400/30 p-4 rounded-2xl flex items-center justify-between text-amber-300 text-xs font-mono">
          <div className="flex items-center space-x-3">
            <Lock className="w-4 h-4 flex-shrink-0 animate-pulse" />
            <span>Scoreboard is currently frozen! Click "Freeze & Reveal Ceremony" to reveal standings.</span>
          </div>
          <button
            onClick={() => setIsRevealOpen(true)}
            className="underline hover:text-white font-bold"
          >
            Open Ceremony &rarr;
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 text-xs font-mono font-semibold pb-2">
        <button
          onClick={() => setActiveTab('scoreboard')}
          className={`px-3 py-1.5 rounded-lg transition ${
            activeTab === 'scoreboard'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Scoreboard
        </button>
        <button
          onClick={() => setActiveTab('problems')}
          className={`px-3 py-1.5 rounded-lg transition ${
            activeTab === 'problems'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Problems
        </button>
        <button
          onClick={() => setActiveTab('clarifications')}
          className={`px-3 py-1.5 rounded-lg transition ${
            activeTab === 'clarifications'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Clarifications
        </button>
        <button
          onClick={() => setActiveTab('pass')}
          className={`px-3 py-1.5 rounded-lg transition ${
            activeTab === 'pass'
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Digital Pass & QR
        </button>
        {isPrivileged && (
          <button
            onClick={() => {
              setActiveTab('plagiarism');
              if (!plagiarismReport) handleCheckPlagiarism();
            }}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'plagiarism'
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Plagiarism Detector
          </button>
        )}
      </div>

      {/* Scoreboard Tab View */}
      {activeTab === 'scoreboard' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3 text-center w-12">Rank</th>
                <th className="px-4 py-3">Contestant</th>
                <th className="px-4 py-3 text-center">Solved</th>
                <th className="px-4 py-3 text-center">Penalty</th>
                {contest.problems?.map((p: any) => (
                  <th key={p.label} className="px-4 py-3 text-center w-16">
                    {p.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {standings.map((s) => (
                <tr key={s._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 text-center font-bold text-white">
                    {s.rank === 1 ? '🥇 1' : s.rank === 2 ? '🥈 2' : s.rank === 3 ? '🥉 3' : s.rank}
                  </td>
                  <td className="px-4 py-3 font-medium text-white flex items-center space-x-2">
                    <span>{s.userId?.displayName || 'Deleted User'}</span>
                    <span className="text-slate-500 font-normal">@{s.userId?.handle}</span>
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-emerald-400">{s.totalSolved}</td>
                  <td className="px-4 py-3 text-center text-slate-300">{s.totalPenalty}</td>
                  {contest.problems?.map((p: any) => {
                    const cell = s.cells?.[p.label];
                    return (
                      <td key={p.label} className="px-2 py-3 text-center">
                        {cell?.solved ? (
                          <div className="bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 rounded py-1">
                            <div className="font-bold">+{cell.attempts > 1 ? cell.attempts - 1 : ''}</div>
                            <div className="text-[10px] text-emerald-500/80">
                              {Math.floor((cell.acceptedAtSeconds || 0) / 60)}m
                            </div>
                          </div>
                        ) : cell?.isPending ? (
                          <div className="bg-amber-500/20 text-amber-400 border border-amber-400/30 rounded py-1">
                            <span className="font-bold">?</span>
                          </div>
                        ) : cell?.attempts > 0 ? (
                          <div className="bg-red-500/20 text-red-400 border border-red-400/30 rounded py-1">
                            <span>-{cell.attempts}</span>
                          </div>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Problems Tab View */}
      {activeTab === 'problems' && (
        <div className="grid gap-3">
          {contest.problems?.map((p: any) => (
            <Link
              key={p.label}
              to={`/problems/${p.problemId?.slug || 'two-sum'}`}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-4 rounded-2xl flex items-center justify-between transition"
            >
              <div className="flex items-center space-x-4">
                <span className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-400/30 text-sky-400 flex items-center justify-center font-bold font-mono">
                  {p.label}
                </span>
                <span className="font-semibold text-white text-sm">{p.problemId?.title}</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">{p.points || 100} pts</span>
            </Link>
          ))}
        </div>
      )}

      {/* Clarifications Tab View */}
      {activeTab === 'clarifications' && (
        <div className="space-y-6">
          <form onSubmit={handleAskClarification} className="space-y-3 bg-slate-900 p-5 rounded-2xl border border-slate-800">
            <label className="text-xs font-bold text-slate-400 uppercase font-mono">Ask a Clarification</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask the jury a question regarding problem statement clarity or limits..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 h-24"
            />
            <button
              type="submit"
              className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
            >
              Submit Question
            </button>
          </form>

          <div className="space-y-3 font-mono">
            {clarifications.map((c) => (
              <div key={c._id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>Question from @{c.userId?.handle}</span>
                  <span>{new Date(c.createdAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-slate-200">{c.question}</p>
                {c.answer && (
                  <div className="mt-2 pl-3 border-l-2 border-sky-500 text-sky-300">
                    <span className="font-bold">Answer: </span> {c.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature 15: Digital Contest Pass View */}
      {activeTab === 'pass' && (
        <DigitalContestPass
          contestTitle={contest.title}
          userHandle={user?.handle || 'contestant'}
          userDisplayName={user?.displayName || 'Contest Participant'}
          startAt={contest.startAt}
          mode={contest.mode.toUpperCase()}
        />
      )}

      {/* Feature 11: Plagiarism Detector View */}
      {activeTab === 'plagiarism' && isPrivileged && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                <span>Winnowing-based Plagiarism Detection</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Tokenized k-gram fingerprinting comparison across all contest submissions.
              </p>
            </div>
            <button
              onClick={handleCheckPlagiarism}
              disabled={loadingPlagiarism}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition"
            >
              {loadingPlagiarism ? 'Scanning...' : 'Re-run Detection'}
            </button>
          </div>

          {plagiarismReport && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center space-x-6 text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span>Submissions Analyzed: {plagiarismReport.totalSubmissionsChecked}</span>
                <span>Suspicious Pairs: {plagiarismReport.suspiciousPairsCount}</span>
              </div>

              {plagiarismReport.suspiciousPairs.length === 0 ? (
                <div className="p-8 text-center text-emerald-400 bg-slate-950 rounded-xl border border-slate-800">
                  <CheckCircle2 className="w-6 h-6 mx-auto mb-2" />
                  <span>No suspicious similarities detected. Submissions are clean!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {plagiarismReport.suspiciousPairs.map((pair: any, idx: number) => (
                    <div
                      key={idx}
                      className="bg-slate-950 border border-red-500/30 p-3 rounded-xl flex items-center justify-between"
                    >
                      <div>
                        <div className="text-white font-bold">
                          @{pair.submission1.handle} &harr; @{pair.submission2.handle}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Problem: {pair.problemTitle || pair.problemId} | Matched Tokens: {pair.sharedFingerprintsCount}
                        </div>
                      </div>
                      <span className="bg-red-500/20 text-red-300 border border-red-500/30 px-2.5 py-1 rounded font-bold">
                        {Math.round(pair.similarityScore * 100)}% Similarity
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Feature 4: Freeze & Reveal Ceremony Modal */}
      <FreezeRevealModal
        isOpen={isRevealOpen}
        onClose={() => setIsRevealOpen(false)}
        contestTitle={contest.title}
        initialStandings={formattedStandingsForReveal}
        problemLabels={problemLabels}
      />

      {/* Feature 17: Certificate of Achievement Modal */}
      <CertificateModal
        isOpen={isCertOpen}
        onClose={() => setIsCertOpen(false)}
        recipientName={user?.displayName || 'Contestant'}
        recipientHandle={user?.handle || 'coder'}
        achievementTitle={contest.title}
        rankText={standings[0]?.userId?.handle === user?.handle ? '1st Place Champion' : 'Top Contender'}
      />
    </div>
  );
};
