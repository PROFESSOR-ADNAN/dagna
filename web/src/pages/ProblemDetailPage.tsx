import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../services/api.js';
import { CodeEditor } from '../editor/CodeEditor.js';
import { useAuth } from '../context/AuthContext.js';
import { LANGUAGES, SupportedLanguage, LANGUAGE_REGISTRY } from '@dagna/shared';
import {
  Send,
  Play,
  Clock,
  Cpu,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  MessageSquare,
  Wand2,
  FileCode,
  Terminal,
  Maximize2,
} from 'lucide-react';
import { TestcaseDiffViewer } from '../components/TestcaseDiffViewer.js';
import { triggerSubmissionToast } from '../components/SubmissionToast.js';

export const ProblemDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const [problem, setProblem] = useState<any>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(LANGUAGES.CPP);
  const [sourceCode, setSourceCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunningCustom, setIsRunningCustom] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<any>(null);
  const [customRunResult, setCustomRunResult] = useState<any>(null);
  const [customInput, setCustomInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Left Column Tab State: 'statement' | 'editorial' | 'discussion' | 'generator'
  const [activeTab, setActiveTab] = useState<'statement' | 'editorial' | 'discussion' | 'generator'>('statement');

  // Generator state (Feature 14)
  const [generatorCode, setGeneratorCode] = useState('import random\n# Generate random testcase\nn = random.randint(1, 100)\nprint(n)');
  const [refSolutionCode, setRefSolutionCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatorMsg, setGeneratorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadProblem() {
      try {
        const data = await apiRequest(`/problems/${slug}`);
        if (data.success) {
          setProblem(data.problem);
          if (data.problem.samples && data.problem.samples.length > 0) {
            setCustomInput(data.problem.samples[0].input);
          }
          if (data.problem.editorial?.codeSnippets?.python) {
            setRefSolutionCode(data.problem.editorial.codeSnippets.python);
          }
        }
      } catch (err) {
        console.error('Failed to load problem:', err);
      }
    }
    loadProblem();
  }, [slug]);

  const handleCopySample = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Feature 2: Ephemeral Sandbox "Run Code"
  const handleRunCode = async () => {
    setIsRunningCustom(true);
    setCustomRunResult(null);

    try {
      const res = await apiRequest('/submissions/run-custom', {
        method: 'POST',
        body: JSON.stringify({
          problemId: problem.id,
          language: selectedLanguage,
          source: sourceCode,
          stdin: customInput,
        }),
      });

      if (res.success) {
        setCustomRunResult(res.result);
      }
    } catch (err: any) {
      setCustomRunResult({
        verdict: 'RE',
        stderr: err.message || 'Execution failed',
        stdout: '',
        executionTimeMs: 0,
        memoryKB: 0,
      });
    } finally {
      setIsRunningCustom(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      alert('Please sign in to submit code.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionStatus({ state: 'queued' });

    try {
      const clientSubmissionId = crypto.randomUUID();
      const res = await apiRequest('/submissions', {
        method: 'POST',
        body: JSON.stringify({
          problemId: problem.id,
          language: selectedLanguage,
          source: sourceCode,
          clientSubmissionId,
        }),
      });

      if (res.success) {
        setSubmissionStatus({ id: res.submission.id, state: 'queued' });
        pollSubmission(res.submission.id);
      }
    } catch (err: any) {
      alert(err.message || 'Submission failed');
      setIsSubmitting(false);
      setSubmissionStatus(null);
    }
  };

  const pollSubmission = (subId: string) => {
    const interval = setInterval(async () => {
      try {
        const data = await apiRequest(`/submissions/${subId}`);
        if (data.success && data.submission.state === 'judged') {
          setSubmissionStatus(data.submission);
          setIsSubmitting(false);
          clearInterval(interval);

          // Feature 7: Trigger floating toast notification!
          triggerSubmissionToast({
            id: data.submission._id,
            problemTitle: problem.title,
            verdict: data.submission.verdict || 'AC',
            timeMs: data.submission.timeMs,
            memoryKB: data.submission.memoryKB,
            language: data.submission.language,
          });
        }
      } catch {
        clearInterval(interval);
        setIsSubmitting(false);
      }
    }, 2000);
  };

  // Feature 14: Automated Test Generator for Setters
  const handleGenerateTests = async () => {
    setIsGenerating(true);
    setGeneratorMsg(null);

    try {
      const res = await apiRequest(`/problems/${problem.id}/generate-tests`, {
        method: 'POST',
        body: JSON.stringify({
          generatorSource: generatorCode,
          generatorLanguage: 'python',
          solutionSource: refSolutionCode || sourceCode,
          solutionLanguage: selectedLanguage,
          count: 3,
        }),
      });

      if (res.success) {
        setGeneratorMsg(`Generated and saved ${res.generatedCount} testcases successfully!`);
        // Refresh problem to load new samples
        const refreshed = await apiRequest(`/problems/${slug}`);
        if (refreshed.success) {
          setProblem(refreshed.problem);
        }
      }
    } catch (err: any) {
      setGeneratorMsg(`Error: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!problem) {
    return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;
  }

  const statement =
    i18n.language === 'am' && problem.statements?.am
      ? problem.statements.am
      : problem.statements?.en || {
          title: problem.title,
          description: 'Problem statement description.',
          inputFormat: 'Standard Input',
          outputFormat: 'Standard Output',
        };

  const isSetterOrAdmin = user?.role === 'setter' || user?.role === 'admin';

  return (
    <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-6">
      {/* Left Column: Multi-Tab Container */}
      <div className="space-y-6 flex flex-col">
        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('statement')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
              activeTab === 'statement'
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Problem Statement</span>
          </button>

          <button
            onClick={() => setActiveTab('editorial')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
              activeTab === 'editorial'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Editorial & Solution</span>
          </button>

          <button
            onClick={() => setActiveTab('discussion')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
              activeTab === 'discussion'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Discussion (4)</span>
          </button>

          {isSetterOrAdmin && (
            <button
              onClick={() => setActiveTab('generator')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                activeTab === 'generator'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Test Generator</span>
            </button>
          )}
        </div>

        {/* Tab 1: Statement */}
        {activeTab === 'statement' && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-white">{statement.title || problem.title}</h1>
                <span className="bg-slate-800 text-sky-400 text-xs px-2.5 py-1 rounded font-mono font-semibold">
                  {problem.difficulty}
                </span>
              </div>

              <div className="flex items-center space-x-6 text-xs text-slate-400 mt-3 font-mono">
                <span className="flex items-center space-x-1.5">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <span>Time Limit: {problem.limits.cpuTimeMs} ms</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Cpu className="w-4 h-4 text-slate-500" />
                  <span>Memory Limit: {problem.limits.memoryLimitMB} MB</span>
                </span>
              </div>
            </div>

            <div className="prose prose-invert max-w-none text-slate-300 space-y-4 text-sm leading-relaxed">
              <p>{statement.description}</p>

              <h3 className="text-base font-bold text-white mt-6">{t('problem.inputFormat')}</h3>
              <p>{statement.inputFormat}</p>

              <h3 className="text-base font-bold text-white mt-6">{t('problem.outputFormat')}</h3>
              <p>{statement.outputFormat}</p>

              {/* Sample Tests */}
              <div className="space-y-4 pt-4">
                <h3 className="text-base font-bold text-white">{t('problem.samples')}</h3>
                {problem.samples.map((sample: any, idx: number) => (
                  <div key={idx} className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-lg border border-slate-800">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1 font-mono">
                        <span>Input #{idx + 1}</span>
                        <button
                          onClick={() => handleCopySample(sample.input, idx)}
                          className="hover:text-white transition flex items-center space-x-1"
                        >
                          {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedIndex === idx ? t('problem.copied') : t('problem.copy')}</span>
                        </button>
                      </div>
                      <pre className="bg-slate-900 p-2.5 rounded text-xs font-mono text-slate-200 overflow-x-auto">
                        {sample.input}
                      </pre>
                    </div>

                    <div>
                      <div className="text-xs text-slate-400 mb-1 font-mono">Output #{idx + 1}</div>
                      <pre className="bg-slate-900 p-2.5 rounded text-xs font-mono text-slate-200 overflow-x-auto">
                        {sample.output}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Editorial & Solution (Feature 13) */}
        {activeTab === 'editorial' && (
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6">
            <div>
              <div className="inline-flex items-center space-x-2 bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold mb-2">
                <span>Official Jury Editorial</span>
              </div>
              <h2 className="text-xl font-bold text-white">Algorithmic Approach & Analysis</h2>
            </div>

            <div className="prose prose-invert text-xs text-slate-300 leading-relaxed space-y-3 font-mono">
              <p>
                {problem.editorial?.solutionText ||
                  'The optimal approach uses hash indexing to achieve linear time complexity O(N), trading O(N) space for instantaneous lookups.'}
              </p>

              <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800 my-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Time Complexity</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {problem.editorial?.timeComplexity || 'O(N)'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Space Complexity</span>
                  <span className="text-sky-400 font-bold text-sm">
                    {problem.editorial?.spaceComplexity || 'O(N)'}
                  </span>
                </div>
              </div>

              {problem.editorial?.codeSnippets?.cpp && (
                <div className="space-y-1">
                  <span className="text-slate-400 text-[11px]">C++20 Reference Implementation:</span>
                  <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-sky-300 text-[11px]">
                    {problem.editorial.codeSnippets.cpp}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Discussion */}
        {activeTab === 'discussion' && (
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Community Discussion & Insights</h3>
            <div className="space-y-3 font-mono text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span className="text-sky-400 font-bold">@abinet_eth</span>
                  <span>2 hours ago</span>
                </div>
                <p className="text-slate-200">
                  Be careful with edge cases when array values are negative. A hash table handles it seamlessly compared to direct indexing!
                </p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span className="text-emerald-400 font-bold">@hanna_codes</span>
                  <span>1 day ago</span>
                </div>
                <p className="text-slate-200">
                  Accepted in 12ms with Python 3 using <code>dict()</code> lookup. Remember to check if complement equals current element!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Testcase Generator (Feature 14) */}
        {activeTab === 'generator' && isSetterOrAdmin && (
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Wand2 className="w-4 h-4 text-amber-400" />
                  <span>Automated Stress Test Generator</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Produce random inputs and auto-compute outputs via reference solution.
                </p>
              </div>

              <button
                onClick={handleGenerateTests}
                disabled={isGenerating}
                className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{isGenerating ? 'Generating...' : 'Generate 3 Tests'}</span>
              </button>
            </div>

            {generatorMsg && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-emerald-400">
                {generatorMsg}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Python 3 Input Generator Script:</label>
              <textarea
                value={generatorCode}
                onChange={(e) => setGeneratorCode(e.target.value)}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Code Editor & Execution Runner */}
      <div className="space-y-4 flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <label className="text-xs text-slate-400 uppercase font-bold font-mono">
              {t('problem.language')}:
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value as SupportedLanguage)}
              className="bg-slate-800 border border-slate-700 text-xs text-white rounded px-3 py-1.5 focus:outline-none focus:border-sky-500 font-mono"
            >
              {Object.values(LANGUAGE_REGISTRY).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            {/* Feature 2: Ephemeral Run Code */}
            <button
              onClick={handleRunCode}
              disabled={isRunningCustom || !sourceCode.trim()}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 font-medium text-xs px-3 py-2 rounded-lg transition"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isRunningCustom ? 'Running...' : 'Run Code'}</span>
            </button>

            {/* Official Submission */}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !sourceCode.trim()}
              className="flex items-center space-x-1.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white font-medium text-xs px-4 py-2 rounded-lg shadow-sm transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Evaluating...' : t('problem.submit')}</span>
            </button>
          </div>
        </div>

        {/* Code Editor */}
        <CodeEditor
          problemId={problem.id}
          language={selectedLanguage}
          onCodeChange={setSourceCode}
        />

        {/* Custom Input Accordion */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="font-semibold text-slate-300">Custom Input (stdin)</span>
            <button
              onClick={() => {
                if (problem.samples && problem.samples.length > 0) {
                  setCustomInput(problem.samples[0].input);
                }
              }}
              className="hover:text-white transition"
            >
              Reset to Sample #1
            </button>
          </div>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            rows={2}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500"
            placeholder="Type custom standard input to test..."
          />
        </div>

        {/* Custom Run Output Console (Feature 2 & Feature 3 Diff Viewer) */}
        {customRunResult && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 font-mono">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-400 flex items-center space-x-1.5">
                <Terminal className="w-4 h-4 text-sky-400" />
                <span>Execution Output Console</span>
              </span>
              <div className="flex items-center space-x-3">
                <span className="text-slate-400 text-[11px]">{customRunResult.executionTimeMs} ms</span>
                <span
                  className={`px-2 py-0.5 rounded font-bold text-xs ${
                    customRunResult.verdict === 'AC'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                >
                  {customRunResult.verdict}
                </span>
              </div>
            </div>

            {/* Feature 3: Visual Diff Viewer */}
            {customRunResult.diff ? (
              <TestcaseDiffViewer
                expected={customRunResult.diff.expected}
                actual={customRunResult.diff.actual}
                input={customRunResult.input}
              />
            ) : (
              <div className="space-y-2">
                {customRunResult.stdout && (
                  <div>
                    <span className="text-[11px] text-slate-400 block mb-1">Standard Output:</span>
                    <pre className="bg-slate-950 p-3 rounded-lg text-xs text-slate-200 overflow-x-auto border border-slate-800">
                      {customRunResult.stdout}
                    </pre>
                  </div>
                )}
                {customRunResult.stderr && (
                  <div>
                    <span className="text-[11px] text-red-400 block mb-1">Standard Error:</span>
                    <pre className="bg-slate-950 p-3 rounded-lg text-xs text-red-300 overflow-x-auto border border-red-500/30">
                      {customRunResult.stderr}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Live Official Submission Status Card */}
        {submissionStatus && (
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl space-y-2 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 uppercase">Live Evaluation Status</span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded ${
                  submissionStatus.verdict === 'AC'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30'
                    : submissionStatus.verdict === 'WA'
                    ? 'bg-red-500/20 text-red-400 border border-red-400/30'
                    : submissionStatus.verdict === 'TLE'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-400/30'
                    : 'bg-sky-500/20 text-sky-400'
                }`}
              >
                {submissionStatus.verdict || submissionStatus.state}
              </span>
            </div>

            {submissionStatus.verdict && (
              <div className="flex items-center space-x-6 text-xs text-slate-300 pt-1">
                <span>Time: {submissionStatus.timeMs} ms</span>
                <span>Memory: {Math.round(submissionStatus.memoryKB / 1024)} MB</span>
                {submissionStatus.failedTest && (
                  <span className="text-red-400">Failed on Test #{submissionStatus.failedTest}</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
