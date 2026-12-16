import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Code2,
  Flag,
  Play,
  Save,
  SkipForward,
} from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import type {
  DiagnosticDraft,
  DiagnosticPracticalItem,
  DiagnosticPracticalRecord,
  DiagnosticQuestionItem,
} from '../../types/curriculum';
import { classifyLevelRuntime, executeWorkspaceCode } from '../../utils/isolatedRunner';
import { CodeEditorPane } from '../arena/CodeEditorPane';
import { NonCodingTaskPanel } from '../arena/NonCodingTaskPanel';
import { CodeBlock } from '../learn/CodeBlock';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface AssessmentRunnerProps {
  role: string;
  questions: DiagnosticQuestionItem[];
  practicals: DiagnosticPracticalItem[];
  initialDraft?: DiagnosticDraft | null;
  onSaveDraft: (draft: DiagnosticDraft) => void;
  onSaveAndExit: (draft: DiagnosticDraft) => void;
  onSubmitAssessment: (payload: {
    answers: Record<string, number | null>;
    skippedIds: string[];
    flaggedIds: string[];
    practicalResults: Record<string, DiagnosticPracticalRecord>;
    elapsedSeconds: number;
  }) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function AssessmentRunner({
  role,
  questions,
  practicals,
  initialDraft,
  onSaveDraft,
  onSaveAndExit,
  onSubmitAssessment,
}: AssessmentRunnerProps) {
  const totalSteps = questions.length + practicals.length;

  const [stepIndex, setStepIndex] = useState<number>(() =>
    Math.min(Math.max(0, initialDraft?.currentStepIndex ?? 0), Math.max(0, totalSteps - 1))
  );
  const [answers, setAnswers] = useState<Record<string, number | null>>(
    () => initialDraft?.answers ?? {}
  );
  const [skippedIds, setSkippedIds] = useState<string[]>(
    () => initialDraft?.skippedIds ?? []
  );
  const [flaggedIds, setFlaggedIds] = useState<string[]>(
    () => initialDraft?.flaggedIds ?? []
  );
  const [practicalResults, setPracticalResults] = useState<
    Record<string, DiagnosticPracticalRecord>
  >(() => initialDraft?.practicalResults ?? {});

  const [practicalCodes, setPracticalCodes] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const pr of practicals) {
      init[pr.practicalId] =
        initialDraft?.practicalResults[pr.practicalId]?.code ??
        levelsById[pr.levelId]?.starter ??
        '';
    }
    return init;
  });

  const [showTimer, setShowTimer] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(
    () => initialDraft?.elapsedSeconds ?? 0
  );
  const [runningPractical, setRunningPractical] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const buildDraft = (nextIdx = stepIndex): DiagnosticDraft => ({
    role,
    startedAt: initialDraft?.startedAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    currentStepIndex: nextIdx,
    questionIds: questions.map((q) => q.questionId),
    practicalIds: practicals.map((p) => p.practicalId),
    answers,
    skippedIds,
    flaggedIds,
    practicalResults,
    elapsedSeconds,
  });

  const isQuestionStep = stepIndex < questions.length;
  const activeQuestion = isQuestionStep ? questions[stepIndex] : undefined;
  const activePractical = !isQuestionStep
    ? practicals[stepIndex - questions.length]
    : undefined;

  const activePracticalLevel = activePractical
    ? levelsById[activePractical.levelId]
    : undefined;
  const activeRuntime = useMemo(
    () => (activePracticalLevel ? classifyLevelRuntime(activePracticalLevel) : null),
    [activePracticalLevel]
  );

  const completedCount =
    questions.filter(
      (q) => answers[q.questionId] !== undefined && answers[q.questionId] !== null
    ).length +
    practicals.filter((p) => practicalResults[p.practicalId]?.attempted).length;

  const handleSelectOption = (questionId: string, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optIdx }));
    setSkippedIds((prev) => prev.filter((id) => id !== questionId));
  };

  const handleSkipCurrent = () => {
    const itemId = activeQuestion
      ? activeQuestion.questionId
      : activePractical?.practicalId;
    if (!itemId) return;

    if (activeQuestion) {
      setAnswers((prev) => ({ ...prev, [itemId]: null }));
    }
    setSkippedIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));

    if (stepIndex < totalSteps - 1) {
      const next = stepIndex + 1;
      setStepIndex(next);
      onSaveDraft(buildDraft(next));
    }
  };

  const handleToggleFlag = () => {
    const itemId = activeQuestion
      ? activeQuestion.questionId
      : activePractical?.practicalId;
    if (!itemId) return;
    setFlaggedIds((prev) =>
      prev.includes(itemId) ? prev.filter((i) => i !== itemId) : [...prev, itemId]
    );
  };

  const handleRunPractical = async () => {
    if (runningPractical) return;
    if (!activePractical || !activePracticalLevel) return;
    const code = practicalCodes[activePractical.practicalId] ?? '';
    const challenge =
      activePracticalLevel.practice[activePractical.challengeIndex] ??
      activePracticalLevel.practice[0];

    setRunningPractical(true);
    const res = await executeWorkspaceCode({
      level: activePracticalLevel,
      code,
      customStdin: challenge.tests[0]?.input ?? '',
      tests: challenge.tests,
      runTests: true,
    });
    setRunningPractical(false);

    const passed = res.overallStatus === 'Passed';
    const nextRecord: DiagnosticPracticalRecord = {
      practicalId: activePractical.practicalId,
      levelId: activePractical.levelId,
      skillCategory: activePractical.skillCategory,
      attempted: true,
      passed,
      status: res.overallStatus,
      code,
    };

    setPracticalResults((prev) => ({
      ...prev,
      [activePractical.practicalId]: nextRecord,
    }));
  };

  const currentItemId = activeQuestion
    ? activeQuestion.questionId
    : activePractical?.practicalId ?? '';
  const isFlagged = flaggedIds.includes(currentItemId);

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10">
      {/* Distraction-Free Header */}
      <div className="sb-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#22D3EE]">
              {role} · Diagnostic Assessment
            </div>
            <h1 className="mt-0.5 text-xl font-bold text-[#F8FAFC] sm:text-2xl">
              Step {stepIndex + 1} of {totalSteps}
              <span className="ml-2 font-mono text-sm font-normal text-[#A8B3CF]">
                ({completedCount} answered · {skippedIds.length} skipped)
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTimer((t) => !t)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-1.5 font-mono text-xs text-[#A8B3CF] hover:text-[#F8FAFC] sm:min-h-[34px]"
            >
              <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span className="tabular-nums">
                {showTimer ? formatDuration(elapsedSeconds) : 'Timer hidden'}
              </span>
            </button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSaveAndExit(buildDraft())}
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save and continue later</span>
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <ProgressIndicator
            value={completedCount + skippedIds.length}
            max={totalSteps}
            label="Assessment progress (answers are evaluated on submission)"
            tone="cyan"
          />
        </div>

        {/* Item Navigator Dots */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {questions.map((q, i) => {
            const answered = answers[q.questionId] !== undefined && answers[q.questionId] !== null;
            const skipped = skippedIds.includes(q.questionId);
            const flagged = flaggedIds.includes(q.questionId);
            const active = i === stepIndex;

            return (
              <button
                key={q.questionId}
                type="button"
                onClick={() => setStepIndex(i)}
                aria-label={`Question ${i + 1}: ${q.skillCategory}`}
                className={`relative min-h-[40px] min-w-[38px] rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors sm:min-h-[32px] sm:min-w-[32px] ${
                  active
                    ? 'border-[#22D3EE] bg-[#17223B] text-[#F8FAFC]'
                    : answered
                    ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10 text-[#64F4C3]'
                    : skipped
                    ? 'border-[#FBBF24]/35 bg-[#FBBF24]/10 text-[#FBBF24]'
                    : 'border-[#A8B3CF]/20 bg-[#080D1A]/60 text-[#A8B3CF]'
                }`}
              >
                {i + 1}
                {flagged && (
                  <span
                    className="ml-1 text-[#F472B6]"
                    aria-label="Flagged for review"
                  >
                    *
                  </span>
                )}
              </button>
            );
          })}

          {practicals.map((p, idx) => {
            const globalIdx = questions.length + idx;
            const attempted = practicalResults[p.practicalId]?.attempted;
            const active = stepIndex === globalIdx;
            return (
              <button
                key={p.practicalId}
                type="button"
                onClick={() => setStepIndex(globalIdx)}
                className={`inline-flex min-h-[40px] items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors sm:min-h-[32px] ${
                  active
                    ? 'border-[#8B5CF6] bg-[#17223B] text-[#F8FAFC]'
                    : attempted
                    ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10 text-[#64F4C3]'
                    : 'border-[#8B5CF6]/30 bg-[#080D1A]/60 text-[#C4B5FD]'
                }`}
              >
                <Code2 className="h-3 w-3" />
                P{idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Question OR Practical Challenge Card */}
      {isQuestionStep && activeQuestion ? (
        <section className="sb-card min-w-0 space-y-5 p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A8B3CF]">
            <div>
              <span className="font-semibold text-[#64F4C3]">
                {activeQuestion.skillCategory}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {activeQuestion.questionType === 'application'
                  ? 'Application Check'
                  : 'Conceptual Check'}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono">{activeQuestion.questionId}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleFlag}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors sm:min-h-[32px] ${
                isFlagged
                  ? 'border-[#F472B6]/50 bg-[#F472B6]/15 text-[#F472B6]'
                  : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{isFlagged ? 'Flagged' : 'Flag for review'}</span>
            </button>
          </div>

          <h2 className="break-words text-lg font-bold leading-snug text-[#F8FAFC] sm:text-xl">
            {activeQuestion.question}
          </h2>

          {activeQuestion.codeSnippet && (
            <CodeBlock
              code={activeQuestion.codeSnippet}
              language="Reference Snippet"
              title="Code Context"
            />
          )}

          {/* Answer Choices (No Answer Reveal During Diagnostic) */}
          <div className="space-y-2.5">
            {activeQuestion.options.map((opt, idx) => {
              const selected = answers[activeQuestion.questionId] === idx;
              return (
                <label
                  key={idx}
                  className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors sm:p-4 ${
                    selected
                      ? 'border-[#22D3EE] bg-[#17223B] text-[#F8FAFC]'
                      : 'border-[#A8B3CF]/15 bg-[#080D1A]/60 text-[#F8FAFC]/90 hover:border-[#22D3EE]/40'
                  }`}
                >
                  <input
                    type="radio"
                    name={`diag-q-${activeQuestion.questionId}`}
                    checked={selected}
                    onChange={() => handleSelectOption(activeQuestion.questionId, idx)}
                    className="mt-1 shrink-0"
                  />
                  <span className="min-w-0 break-words">{opt}</span>
                </label>
              );
            })}
          </div>
        </section>
      ) : activePractical && activePracticalLevel && activeRuntime ? (
        <section className="sb-card min-w-0 space-y-5 p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A8B3CF]">
            <div>
              <span className="font-semibold text-[#C4B5FD]">
                Practical Challenge · {activePractical.skillCategory}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{activePracticalLevel.language ?? 'Practice'}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleFlag}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                isFlagged
                  ? 'border-[#F472B6]/50 bg-[#F472B6]/15 text-[#F472B6]'
                  : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isFlagged ? 'Flagged' : 'Flag for review'}</span>
            </button>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#F8FAFC]">
              {activePractical.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#A8B3CF]">{activePractical.prompt}</p>
          </div>

          {activeRuntime.runtimeKind === 'non-coding' ? (
            <NonCodingTaskPanel
              level={activePracticalLevel}
              challenge={
                activePracticalLevel.practice[activePractical.challengeIndex] ??
                activePracticalLevel.practice[0]
              }
              runtimeNotice={activeRuntime.notice}
              isVerified={Boolean(practicalResults[activePractical.practicalId]?.attempted)}
              onSaveSubmission={(sub, verifyNow) => {
                setPracticalResults((prev) => ({
                  ...prev,
                  [activePractical.practicalId]: {
                    practicalId: activePractical.practicalId,
                    levelId: activePractical.levelId,
                    skillCategory: activePractical.skillCategory,
                    attempted: true,
                    passed: verifyNow,
                    status: sub.status,
                    code: sub.code,
                  },
                }));
              }}
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-3.5 py-2 text-xs text-[#A8B3CF]">
                {activeRuntime.notice}
              </div>

              <CodeEditorPane
                value={practicalCodes[activePractical.practicalId] ?? ''}
                onChange={(val) =>
                  setPracticalCodes((prev) => ({
                    ...prev,
                    [activePractical.practicalId]: val,
                  }))
                }
                language={activeRuntime.defaultEditorLanguage}
                minHeight="240px"
                ariaLabel={`Practical diagnostic editor for ${activePractical.title}`}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                {activeRuntime.canExecuteInBrowser ? (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={runningPractical}
                    onClick={handleRunPractical}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {runningPractical ? 'Checking Tests...' : 'Run & Check Practical'}
                    </span>
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const code = practicalCodes[activePractical.practicalId] ?? '';
                      setPracticalResults((prev) => ({
                        ...prev,
                        [activePractical.practicalId]: {
                          practicalId: activePractical.practicalId,
                          levelId: activePractical.levelId,
                          skillCategory: activePractical.skillCategory,
                          attempted: code.trim().length > 8,
                          passed: false,
                          status: 'Pending Review',
                          code,
                        },
                      }));
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Save Code Draft (Pending Review)</span>
                  </Button>
                )}

                {practicalResults[activePractical.practicalId] && (
                  <span className="font-mono text-xs font-semibold text-[#64F4C3]">
                    Recorded status: {practicalResults[activePractical.practicalId].status}
                  </span>
                )}
              </div>
            </div>
          )}
        </section>
      ) : null}

      {/* Navigation & Final Submit Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </Button>

          <Button variant="ghost" onClick={handleSkipCurrent}>
            <SkipForward className="h-4 w-4" />
            <span>Skip question</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {stepIndex < totalSteps - 1 ? (
            <Button
              variant="primary"
              onClick={() => {
                const next = Math.min(totalSteps - 1, stepIndex + 1);
                setStepIndex(next);
                onSaveDraft(buildDraft(next));
              }}
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="gold"
              onClick={() =>
                onSubmitAssessment({
                  answers,
                  skippedIds,
                  flaggedIds,
                  practicalResults,
                  elapsedSeconds,
                })
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit Assessment</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
