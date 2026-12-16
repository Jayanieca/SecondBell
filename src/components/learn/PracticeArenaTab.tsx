import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Code2,
  Eye,
  Lightbulb,
  Lock,
  Maximize2,
  Play,
  Send,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import type { Level, PracticalSubmission, UserProfile } from '../../types/curriculum';
import {
  classifyLevelRuntime,
  executeWorkspaceCode,
  isExecutableTestCase,
  type ExecutionBatchResult,
} from '../../utils/isolatedRunner';
import { classifyLevelTaskType } from '../../utils/taskClassification';
import { CodeEditorPane } from '../arena/CodeEditorPane';
import { NonCodingTaskPanel } from '../arena/NonCodingTaskPanel';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { CodeBlock } from './CodeBlock';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';
import { useToast } from '../ui/ToastProvider';

interface PracticeArenaTabProps {
  level: Level;
  user: UserProfile;
  onTogglePractice: (levelId: string, exerciseIdx: number) => void;
  onMarkPracticePassed: (levelId: string, exerciseIdx: number) => void;
  onSaveSubmission: (key: string, submission: PracticalSubmission) => void;
  onMarkDemoCleared: () => void;
  onProceedToBoss: () => void;
}

const CLOCKKEEPER_PUZZLES = [
  { name: 'Hours to minutes', prompt: 'How many minutes are in 7 hours?', expected: '420' },
  {
    name: 'Full boxes',
    prompt: 'How many full boxes of 6 can you fill with 29 apples?',
    expected: '4',
  },
  {
    name: 'Minutes and seconds',
    prompt: 'Express 187 seconds as two integers separated by a space.',
    expected: '3 7',
  },
  {
    name: 'Clockkeeper',
    prompt: 'Format 143 minutes using the pattern 0 h 0 min.',
    expected: '2 h 23 min',
  },
  {
    name: 'Clockkeeper',
    prompt: 'Format 45 minutes using the same pattern.',
    expected: '0 h 45 min',
  },
];

export function PracticeArenaTab({
  level,
  user,
  onTogglePractice,
  onMarkPracticePassed,
  onSaveSubmission,
  onMarkDemoCleared,
  onProceedToBoss,
}: PracticeArenaTabProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { saveArenaDraft, incrementArenaFailure } = useLearningJourney();
  const runtimeInfo = useMemo(() => classifyLevelRuntime(level), [level]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [mobilePane, setMobilePane] = useState<'prompt' | 'editor'>('editor');
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionBatchResult | null>(null);
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [confirmSolution, setConfirmSolution] = useState<Record<number, boolean>>({});
  const [showSolution, setShowSolution] = useState<Record<number, boolean>>({});
  const draftTimeoutRef = useRef<number | null>(null);

  const [demoInputs, setDemoInputs] = useState<string[]>(() =>
    CLOCKKEEPER_PUZZLES.map(() => '')
  );
  const [demoMarks, setDemoMarks] = useState<Array<{ hit: boolean; text: string } | null>>(
    () => CLOCKKEEPER_PUZZLES.map(() => null)
  );
  const [demoMessage, setDemoMessage] = useState<string>(
    user.demo ? 'Already cleared · 150 demo XP saved.' : ''
  );

  useEffect(() => {
    setActiveIdx(0);
    setExecResult(null);
    setShowHint({});
    setConfirmSolution({});
    setShowSolution({});
  }, [level.id]);

  useEffect(() => {
    return () => {
      if (draftTimeoutRef.current) window.clearTimeout(draftTimeoutRef.current);
    };
  }, []);

  const completedIndices = user.practiceDone[level.id] ?? [];
  const activeExercise = level.practice[activeIdx] ?? level.practice[0];
  const respKey = `${level.id}-${activeIdx}`;
  const savedSub = user.arenaSubmissions[respKey];
  const savedDraft = user.arenaDrafts?.[respKey];
  const currentResponse =
    responses[respKey] ?? savedDraft?.code ?? savedSub?.code ?? level.starter ?? '';
  const failureCount = savedDraft?.failureCount ?? 0;
  const lastError = savedDraft?.lastError;
  const hasGenuineAttempt = currentResponse.trim().length >= 8;
  const isVerified = completedIndices.includes(activeIdx);
  const taskMeta = useMemo(
    () => classifyLevelTaskType(level, activeExercise?.task),
    [level, activeExercise?.task]
  );
  const nextPendingIdx = level.practice.findIndex(
    (_, idx) => idx !== activeIdx && !completedIndices.includes(idx)
  );

  const executableCount = (activeExercise?.tests ?? []).filter((t) =>
    isExecutableTestCase(t, runtimeInfo.runtimeKind, level.id)
  ).length;
  const hasAutomatedTests =
    runtimeInfo.canExecuteInBrowser && executableCount > 0;

  const handleCodeChange = (val: string) => {
    setResponses((prev) => ({ ...prev, [respKey]: val }));
    if (draftTimeoutRef.current) window.clearTimeout(draftTimeoutRef.current);
    draftTimeoutRef.current = window.setTimeout(() => {
      saveArenaDraft(respKey, {
        key: respKey,
        code: val,
        language: level.language ?? taskMeta.label,
        updatedAt: new Date().toISOString(),
        failureCount: savedDraft?.failureCount ?? 0,
        lastError: savedDraft?.lastError,
      });
    }, 450);
  };

  const handleRunOrSubmit = async (runTests: boolean) => {
    if (isRunning) return;
    if (currentResponse.trim().length < 4) {
      showToast(
        'Enter an attempt first',
        'Draft your code, query, or solution steps before running.',
        'warning'
      );
      return;
    }

    setIsRunning(true);
    const result = await executeWorkspaceCode({
      level,
      code: currentResponse,
      customStdin: activeExercise.tests[0]?.input ?? '',
      tests: activeExercise.tests,
      runTests,
    });
    setIsRunning(false);
    setExecResult(result);

    if (runTests) {
      onSaveSubmission(respKey, {
        code: currentResponse,
        language: level.language ?? taskMeta.label,
        status:
          result.overallStatus === 'Unavailable'
            ? 'Pending Review'
            : result.overallStatus,
        updatedAt: new Date().toISOString(),
      });

      if (result.overallStatus === 'Passed' && result.tests.length > 0) {
        saveArenaDraft(respKey, null);
        onMarkPracticePassed(level.id, activeIdx);
        showToast(
          `Practice 0${activeIdx + 1} Verified`,
          `${activeExercise.name} (${level.id}) passed automated tests.`,
          'success'
        );
      } else if (result.overallStatus === 'Pending Review') {
        showToast(
          'Draft Saved',
          'Verify output against criteria, then mark verified when ready.',
          'info'
        );
      } else if (result.overallStatus !== 'Unavailable') {
        const failedCase = result.tests.find((t) => t.status !== 'Passed');
        const errMsg =
          result.stderr ||
          failedCase?.error ||
          (failedCase ? `Expected ${failedCase.expected}, got ${failedCase.actual || '(empty)'}` : result.overallStatus);
        incrementArenaFailure(
          respKey,
          errMsg,
          currentResponse,
          level.language ?? taskMeta.label
        );
        if (failureCount + 1 >= 2) {
          setShowHint((prev) => ({ ...prev, [activeIdx]: true }));
        }
        showToast(
          `Check ${result.overallStatus}`,
          'Your draft is preserved — review Expected vs Actual output and hint below.',
          'warning'
        );
      }
    }
  };

  const handleDemoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const results = CLOCKKEEPER_PUZZLES.map((puzzle, idx) => {
      const normalized = demoInputs[idx].trim().replace(/\s+/g, ' ');
      const hit = normalized === puzzle.expected;
      return { hit, text: hit ? 'Correct' : 'Review this result' };
    });
    setDemoMarks(results);

    if ((user.scores.P1 ?? 0) < 4) {
      setDemoMessage('Pass the P1 Knowledge Quest quiz (4/5+) first.');
      return;
    }

    const practiceOk = results.slice(0, 3).filter((r) => r.hit).length >= 2;
    if (practiceOk && results[3].hit && results[4].hit) {
      onMarkDemoCleared();
      setDemoMessage('Clockkeeper cleared! +150 Demo XP earned.');
      showToast('Clockkeeper Cleared!', '+150 Demo XP recorded.', 'success');
    } else {
      setDemoMessage('Solve at least 2 practice prompts and both boss prompts.');
    }
  };

  const hasPracticeFailure =
    !isVerified &&
    ((execResult &&
      execResult.overallStatus !== 'Passed' &&
      execResult.overallStatus !== 'Pending Review' &&
      execResult.overallStatus !== 'Unavailable') ||
      failureCount > 0);

  return (
    <div className="space-y-6">
      <div className="sb-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <ProgressIndicator
              value={completedIndices.length}
              max={level.practice.length}
              label="Practical exercises verified (2/3 required for level completion)"
              tone="cyan"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isVerified && nextPendingIdx !== -1 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setActiveIdx(nextPendingIdx);
                  setExecResult(null);
                }}
              >
                <span>Continue to Exercise 0{nextPendingIdx + 1}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
            {completedIndices.length >= 2 ? (
              <Button variant="primary" size="sm" onClick={onProceedToBoss}>
                <span>Challenge the Guardian</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A]/80 px-3 py-1.5 font-mono text-[11px] text-[#A8B3CF]">
                <Lock className="h-3 w-3 text-[#FBBF24]" />
                <span>
                  Verify {2 - completedIndices.length} more exercise{2 - completedIndices.length === 1 ? '' : 's'} to unlock Guardian XP
                </span>
              </span>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/arena/${level.id}`)}
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>Open Full Coding Arena</span>
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {level.practice.map((ex, idx) => {
            const done = completedIndices.includes(idx);
            const active = activeIdx === idx;
            return (
              <button
                key={ex.name + idx}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setExecResult(null);
                }}
                className={`flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-[36px] ${
                  active
                    ? 'border-[#22D3EE] bg-[#17223B] text-[#F8FAFC]'
                    : 'border-[#A8B3CF]/20 bg-[#080D1A]/60 text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#64F4C3]" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
                <span>
                  0{idx + 1}. {ex.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {hasPracticeFailure && (
        <ContextualNovaTip
          context="practice_fail"
          levelId={level.id}
          failureCount={Math.max(1, failureCount)}
          errorSummary={lastError || execResult?.stderr}
        />
      )}

      {activeExercise && (
        <>
          <div
            role="tablist"
            aria-label="Practice workspace view"
            className="flex items-center gap-2 lg:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'prompt'}
              onClick={() => setMobilePane('prompt')}
              className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors ${
                mobilePane === 'prompt'
                  ? 'border-[#64F4C3] bg-[#17223B] text-[#64F4C3]'
                  : 'border-[#A8B3CF]/20 bg-[#0B1222] text-[#A8B3CF]'
              }`}
            >
              Problem &amp; Hints
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'editor'}
              onClick={() => setMobilePane('editor')}
              className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors ${
                mobilePane === 'editor'
                  ? 'border-[#22D3EE] bg-[#17223B] text-[#22D3EE]'
                  : 'border-[#A8B3CF]/20 bg-[#0B1222] text-[#A8B3CF]'
              }`}
            >
              Code Editor
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Prompt, Input/Expected Output, Hint & Gated Solution */}
            <div
              className={`sb-card min-w-0 space-y-5 p-4 sm:p-6 ${
                mobilePane === 'prompt' ? 'block' : 'hidden lg:block'
              }`}
            >
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A8B3CF]">
                <span className="font-semibold text-[#64F4C3]">
                  Exercise 0{activeIdx + 1}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#22D3EE]">{taskMeta.label}</span>
                <span aria-hidden="true">·</span>
                <span>{level.difficulty}</span>
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-[#F8FAFC]">
                {activeExercise.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/90">
                {activeExercise.task}
              </p>
            </div>

            {activeExercise.tests.length > 0 && (
              <div className="space-y-2">
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#A8B3CF]">
                  Input & Expected Output
                </div>
                {activeExercise.tests.map((test, tIdx) => {
                  const res = execResult?.tests[tIdx];
                  return (
                    <div
                      key={tIdx}
                      className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-3.5 py-2.5 font-mono text-xs"
                    >
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 break-words text-[#A8B3CF]">
                          in: <strong className="text-[#F8FAFC]">{test.input || '(empty)'}</strong>
                        </span>
                        <span className="min-w-0 break-words text-[#64F4C3]">→ {test.expected}</span>
                      </div>
                      {res && (
                        <div className="mt-1.5 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/10 pt-1 text-[11px]">
                          <span className="min-w-0 break-words text-[#A8B3CF]">
                            actual: <span className="text-[#F8FAFC]">{res.actual || '(empty)'}</span>
                          </span>
                          <span
                            className={
                              res.status === 'Passed'
                                ? 'font-bold text-[#64F4C3]'
                                : res.status === 'Pending Review'
                                ? 'font-bold text-[#FBBF24]'
                                : 'font-bold text-[#FB7185]'
                            }
                          >
                            {res.status}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 border-t border-[#A8B3CF]/15 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setShowHint((prev) => ({ ...prev, [activeIdx]: !prev[activeIdx] }))
                }
              >
                <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                {showHint[activeIdx] ? 'Hide Hint' : 'Show Progressive Hint'}
              </Button>

              {hasGenuineAttempt || showSolution[activeIdx] ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setShowSolution((prev) => ({
                      ...prev,
                      [activeIdx]: !prev[activeIdx],
                    }))
                  }
                >
                  <Eye className="h-3.5 w-3.5 text-[#22D3EE]" />
                  {showSolution[activeIdx] ? 'Hide Solution' : 'Show Solution'}
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setConfirmSolution((prev) => ({ ...prev, [activeIdx]: true }))
                  }
                >
                  <Lock className="h-3.5 w-3.5 text-[#A8B3CF]" />
                  Show Solution
                </Button>
              )}
            </div>

            {showHint[activeIdx] && (
              <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-3.5 text-sm text-[#FDE68A]">
                <strong className="block font-mono text-xs uppercase text-[#FBBF24]">
                  Progressive Hint
                </strong>
                {activeExercise.hint}
              </div>
            )}

            {confirmSolution[activeIdx] && !showSolution[activeIdx] && !hasGenuineAttempt && (
              <div className="rounded-xl border border-[#22D3EE]/35 bg-[#17223B] p-4 text-xs text-[#A8B3CF]">
                <p className="m-0 text-[#F8FAFC]">
                  Solutions stay hidden until you draft an attempt or confirm you want to
                  inspect the worked reference early.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowSolution((prev) => ({ ...prev, [activeIdx]: true }));
                      setConfirmSolution((prev) => ({ ...prev, [activeIdx]: false }));
                    }}
                  >
                    Confirm & Reveal Solution
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setConfirmSolution((prev) => ({ ...prev, [activeIdx]: false }))
                    }
                  >
                    Keep Trying First
                  </Button>
                </div>
              </div>
            )}

            {showSolution[activeIdx] && (
              <CodeBlock
                code={activeExercise.solution}
                language={level.language ?? 'Solution'}
                title="Worked Solution"
              />
            )}
          </div>

          {/* Right: CodeMirror Editor or NonCoding Panel */}
          <div
            className={`sb-card min-w-0 flex-col justify-between space-y-4 p-4 sm:p-6 ${
              mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {runtimeInfo.runtimeKind === 'non-coding' ? (
              <NonCodingTaskPanel
                level={level}
                challenge={activeExercise}
                savedSubmission={savedSub}
                runtimeNotice={runtimeInfo.notice}
                isVerified={isVerified}
                onSaveSubmission={(sub, verifyNow) => {
                  onSaveSubmission(respKey, sub);
                  if (verifyNow) {
                    saveArenaDraft(respKey, null);
                    onMarkPracticePassed(level.id, activeIdx);
                    showToast('Practice Verified', `${activeExercise.name} saved.`, 'success');
                  } else {
                    showToast('Draft Saved', 'Saved as pending review.', 'info');
                  }
                }}
              />
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                      <Code2 className="h-4 w-4" />
                      {level.language ?? 'Code Editor'}
                    </span>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isVerified ? 'text-[#64F4C3]' : 'text-[#A8B3CF]'
                      }`}
                    >
                      {isVerified ? 'Verified' : 'Pending submission'}
                    </span>
                  </div>

                  <CodeEditorPane
                    value={currentResponse}
                    onChange={handleCodeChange}
                    language={runtimeInfo.defaultEditorLanguage}
                    minHeight="250px"
                    ariaLabel={`Practice editor for ${activeExercise.name}`}
                  />

                  {execResult && (execResult.stdout || execResult.stderr || execResult.previewHtml) && (
                    <div className="space-y-2 rounded-xl border border-[#A8B3CF]/20 bg-[#060A14] p-3 font-mono text-xs">
                      {execResult.stdout && (
                        <pre className="m-0 max-h-32 overflow-auto border-0 bg-transparent p-0 text-xs text-[#A7F3D0]">
                          {execResult.stdout}
                        </pre>
                      )}
                      {execResult.stderr && (
                        <div className="break-words text-[#FDA4AF]">{execResult.stderr}</div>
                      )}
                      {execResult.previewHtml && (
                        <iframe
                          sandbox=""
                          title={`${level.id} live preview`}
                          srcDoc={execResult.previewHtml}
                          className="h-36 w-full rounded-lg border border-[#A8B3CF]/20 bg-[#0B1120]"
                        />
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/15 pt-4">
                  <div className="flex flex-wrap gap-2">
                    {runtimeInfo.canExecuteInBrowser && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isRunning}
                        onClick={() => handleRunOrSubmit(false)}
                      >
                        <Play className="h-3.5 w-3.5 text-[#22D3EE]" />
                        <span>{isRunning ? 'Running...' : 'Run'}</span>
                      </Button>
                    )}

                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isRunning}
                      onClick={() => handleRunOrSubmit(true)}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {hasAutomatedTests ? 'Submit & Test' : 'Save Submission'}
                      </span>
                    </Button>

                    <Button
                      variant={isVerified ? 'gold' : 'ghost'}
                      size="sm"
                      onClick={() => onTogglePractice(level.id, activeIdx)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isVerified ? 'Verified (Undo)' : 'Self-Verify'}</span>
                    </Button>
                  </div>

                  <Button variant="secondary" size="sm" onClick={onProceedToBoss}>
                    <span>Boss Battle</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </>
            )}
          </div>
          </div>
        </>
      )}

      {level.id === 'P1' && (
        <section className="sb-card p-6">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
            Playable Preview · 150 Demo XP
          </span>
          <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">
            Beat the Clockkeeper (Output Prediction)
          </h3>
          <form onSubmit={handleDemoSubmit} className="mt-4 space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              {CLOCKKEEPER_PUZZLES.map((p, idx) => (
                <div key={p.prompt} className="sb-surface p-3.5">
                  <label className="block text-xs text-[#F8FAFC]">
                    <span className="font-mono font-bold text-[#22D3EE]">
                      {idx < 3 ? `PRACTICE ${idx + 1}` : `BOSS ${idx - 2}`} · {p.name}
                    </span>
                    <span className="mt-1 block text-[#A8B3CF]">{p.prompt}</span>
                    <input
                      type="text"
                      value={demoInputs[idx]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDemoInputs((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                      }}
                      className="mt-2 w-full rounded-lg border border-[#A8B3CF]/25 bg-[#080D1A] px-3 py-1.5 font-mono text-sm text-[#F8FAFC]"
                    />
                  </label>
                  {demoMarks[idx] && (
                    <div
                      className={`mt-1 font-mono text-xs ${
                        demoMarks[idx]!.hit ? 'text-[#64F4C3]' : 'text-[#FBBF24]'
                      }`}
                    >
                      {demoMarks[idx]!.text}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="gold" size="sm">
                Check Clockkeeper Challenge
              </Button>
              {demoMessage && (
                <span className="font-mono text-xs text-[#F8FAFC]">{demoMessage}</span>
              )}
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
