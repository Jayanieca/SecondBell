import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Eye,
  Lightbulb,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Swords,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import { levels, levelsById } from '../../data/loadCurriculum';
import type { PracticalSubmission, UserProfile } from '../../types/curriculum';
import {
  classifyLevelRuntime,
  executeWorkspaceCode,
  isExecutableTestCase,
  type ExecutionBatchResult,
  type ExecutionStatus,
} from '../../utils/isolatedRunner';
import { classifyLevelTaskType } from '../../utils/taskClassification';
import {
  CodeEditorPane,
  type EditorLanguageId,
  type EditorThemeId,
} from '../arena/CodeEditorPane';
import { NonCodingTaskPanel } from '../arena/NonCodingTaskPanel';
import { CodeBlock } from '../learn/CodeBlock';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';
import { useToast } from '../ui/ToastProvider';

interface CodingArenaPageProps {
  user: UserProfile;
  onTogglePractice: (levelId: string, idx: number) => void;
  onMarkPracticePassed: (levelId: string, idx: number) => void;
  onSaveSubmission: (key: string, submission: PracticalSubmission) => void;
  onMarkDemoCleared: () => void;
  onVisitLesson: (id: string) => void;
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

const STATUS_BADGE_CLASSES: Record<ExecutionStatus, string> = {
  Passed: 'border-[#64F4C3]/40 bg-[#64F4C3]/15 text-[#64F4C3]',
  Failed: 'border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]',
  'Runtime Error': 'border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]',
  'Compilation Error': 'border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]',
  'Time Limit Exceeded': 'border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FBBF24]',
  'Pending Review': 'border-[#FBBF24]/35 bg-[#FBBF24]/10 text-[#FBBF24]',
  Unavailable: 'border-[#A8B3CF]/30 bg-[#17223B] text-[#A8B3CF]',
};

const LANGUAGE_LABELS: Record<EditorLanguageId, string> = {
  python: 'Python 3',
  javascript: 'JavaScript',
  c: 'C17',
  cpp: 'C++17',
  java: 'Java 17',
  sql: 'SQL (SQLite)',
  html: 'HTML',
  css: 'CSS',
  plaintext: 'Structured Text',
};

export function CodingArenaPage({
  user,
  onTogglePractice,
  onMarkPracticePassed,
  onSaveSubmission,
  onMarkDemoCleared,
  onVisitLesson,
}: CodingArenaPageProps) {
  const { levelId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { saveArenaDraft, incrementArenaFailure } = useLearningJourney();

  const incomingNovaTransfer = (
    location.state as {
      novaCodeTransfer?: { code: string; language: string; fromLevelId?: string };
    } | null
  )?.novaCodeTransfer;
  const [pendingNovaSnippet, setPendingNovaSnippet] = useState<{
    code: string;
    language: string;
  } | null>(() =>
    incomingNovaTransfer?.code
      ? { code: incomingNovaTransfer.code, language: incomingNovaTransfer.language }
      : null
  );

  const resolvedId = levelId && levelsById[levelId] ? levelId : user.last || 'P1';
  const level = levelsById[resolvedId];
  const runtimeInfo = useMemo(() => classifyLevelRuntime(level), [level]);

  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [editorTheme, setEditorTheme] = useState<EditorThemeId>('one-dark');
  const [fontSize, setFontSize] = useState<12 | 14 | 16>(14);
  const [fullscreen, setFullscreen] = useState(false);
  const [bottomTab, setBottomTab] = useState<'tests' | 'console'>('tests');
  const [mobilePane, setMobilePane] = useState<'problem' | 'editor' | 'output' | 'tests' | 'hints'>('editor');
  const [customStdin, setCustomStdin] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionBatchResult | null>(null);

  const [codes, setCodes] = useState<Record<string, string>>({});
  const [selectedLang, setSelectedLang] = useState<EditorLanguageId>(
    runtimeInfo.defaultEditorLanguage
  );
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [showSolution, setShowSolution] = useState<Record<number, boolean>>({});
  const draftTimerRef = useRef<number | null>(null);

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
    const initialDone = user.practiceDone[resolvedId] ?? [];
    const firstPending = (level?.practice ?? []).findIndex((_, i) => !initialDone.includes(i));
    const startIdx = firstPending !== -1 ? firstPending : 0;
    setActiveExerciseIdx(startIdx);
    setShowHint({});
    setShowSolution({});
    setExecResult(null);
    setSelectedLang(runtimeInfo.defaultEditorLanguage);
    setCustomStdin(level?.practice[startIdx]?.tests[0]?.input ?? '');
    if (level) onVisitLesson(level.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level?.id]);

  useEffect(() => {
    if (incomingNovaTransfer?.code) {
      setPendingNovaSnippet({
        code: incomingNovaTransfer.code,
        language: incomingNovaTransfer.language,
      });
    }
  }, [incomingNovaTransfer]);

  useEffect(() => {
    return () => {
      if (draftTimerRef.current) window.clearTimeout(draftTimerRef.current);
    };
  }, []);

  if (!level) return null;

  const completedIndices = user.practiceDone[level.id] ?? [];
  const activeExercise = level.practice[activeExerciseIdx] ?? level.practice[0];
  const scratchKey = `${level.id}-${activeExerciseIdx}`;
  const savedSubmission = user.arenaSubmissions[scratchKey];
  const savedDraft = user.arenaDrafts?.[scratchKey];
  const currentCode =
    codes[scratchKey] ?? savedDraft?.code ?? savedSubmission?.code ?? level.starter ?? '';
  const failureCount = savedDraft?.failureCount ?? 0;
  const lastError = savedDraft?.lastError;
  const isPracticed = completedIndices.includes(activeExerciseIdx);
  const taskMeta = classifyLevelTaskType(level, activeExercise?.task);
  const nextPendingIdx = level.practice.findIndex(
    (_, idx) => idx !== activeExerciseIdx && !completedIndices.includes(idx)
  );

  const executableTestCount = activeExercise.tests.filter((t) =>
    isExecutableTestCase(t, runtimeInfo.runtimeKind, level.id)
  ).length;
  const hasAutomatedTests =
    runtimeInfo.canExecuteInBrowser && executableTestCount > 0;

  const handleCodeChange = (val: string) => {
    setCodes((prev) => ({ ...prev, [scratchKey]: val }));
    if (draftTimerRef.current) window.clearTimeout(draftTimerRef.current);
    draftTimerRef.current = window.setTimeout(() => {
      saveArenaDraft(scratchKey, {
        key: scratchKey,
        code: val,
        language: LANGUAGE_LABELS[selectedLang],
        updatedAt: new Date().toISOString(),
        failureCount: savedDraft?.failureCount ?? 0,
        lastError: savedDraft?.lastError,
      });
    }, 450);
  };

  const handleSelectExercise = (idx: number) => {
    setActiveExerciseIdx(idx);
    setExecResult(null);
    setCustomStdin(level.practice[idx]?.tests[0]?.input ?? '');
  };

  const handleRunCode = async () => {
    if (isRunning) return;
    if (!currentCode.trim()) {
      showToast('Editor is empty', 'Write code before running.', 'warning');
      return;
    }
    setIsRunning(true);
    setBottomTab('console');
    setMobilePane('output');
    const result = await executeWorkspaceCode({
      level,
      code: currentCode,
      customStdin,
      tests: activeExercise.tests,
      runTests: false,
    });
    setIsRunning(false);
    setExecResult(result);
  };

  const handleSubmitSolution = async () => {
    if (isRunning) return;
    if (!currentCode.trim()) {
      showToast('Enter code first', 'Write your solution before submitting.', 'warning');
      return;
    }

    setIsRunning(true);
    setBottomTab('tests');
    setMobilePane('tests');
    const result = await executeWorkspaceCode({
      level,
      code: currentCode,
      customStdin,
      tests: activeExercise.tests,
      runTests: true,
    });
    setIsRunning(false);
    setExecResult(result);

    onSaveSubmission(scratchKey, {
      code: currentCode,
      language: LANGUAGE_LABELS[selectedLang],
      status:
        result.overallStatus === 'Unavailable'
          ? 'Pending Review'
          : result.overallStatus,
      updatedAt: new Date().toISOString(),
    });

    if (result.overallStatus === 'Passed' && result.tests.length > 0) {
      saveArenaDraft(scratchKey, null);
      onMarkPracticePassed(level.id, activeExerciseIdx);
      showToast(
        `All Test Cases Passed!`,
        `${activeExercise.name} (${level.id}) verified automatically.`,
        'success'
      );
    } else if (result.overallStatus === 'Unavailable') {
      showToast(
        'Sandbox Unavailable Offline',
        'Use local tools to verify, then confirm self-check below.',
        'info'
      );
    } else if (result.overallStatus === 'Pending Review') {
      showToast(
        'Submission Saved for Review',
        runtimeInfo.canExecuteInBrowser
          ? 'Check the preview or SQL output, then mark verified when ready.'
          : 'This language requires local verification or reviewer approval.',
        'info'
      );
    } else {
      const failedCase = result.tests.find((t) => t.status !== 'Passed');
      const errMsg =
        result.stderr ||
        failedCase?.error ||
        (failedCase ? `Expected ${failedCase.expected}, got ${failedCase.actual || '(empty)'}` : result.overallStatus);
      incrementArenaFailure(
        scratchKey,
        errMsg,
        currentCode,
        LANGUAGE_LABELS[selectedLang]
      );
      if (failureCount + 1 >= 2) {
        setShowHint((prev) => ({ ...prev, [activeExerciseIdx]: true }));
      }
      showToast(
        `Submission: ${result.overallStatus}`,
        'Your code is preserved — inspect Expected vs Actual and hints below.',
        'warning'
      );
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
      showToast('Quiz required first', 'Score at least 4/5 on the P1 quiz.', 'warning');
      return;
    }

    const practiceOk = results.slice(0, 3).filter((r) => r.hit).length >= 2;
    if (practiceOk && results[3].hit && results[4].hit) {
      const firstTime = !user.demo;
      onMarkDemoCleared();
      setDemoMessage(
        firstTime
          ? 'Clockkeeper cleared! +150 Demo XP earned.'
          : 'Already cleared. Your 150 Demo XP is saved.'
      );
      showToast('Clockkeeper Cleared!', '+150 Demo XP recorded locally.', 'success');
    } else {
      setDemoMessage('Solve at least 2 practice prompts and both boss prompts.');
    }
  };

  const showFailureTip =
    !isPracticed &&
    ((execResult &&
      execResult.overallStatus !== 'Passed' &&
      execResult.overallStatus !== 'Pending Review' &&
      execResult.overallStatus !== 'Unavailable') ||
      failureCount > 0);

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 h-[100dvh] overflow-y-auto bg-[#080D1A] p-4 sm:p-6'
          : 'space-y-6 pb-10'
      }
    >
      {/* Top Arena Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
        <div className="min-w-0">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
            {taskMeta.label} · {level.id} · {level.world}
          </span>
          <h1 className="mt-1 break-words text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
            {level.title}
          </h1>
          <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
            Verify at least 2 of 3 applied exercises ({level.language ?? 'Practice'})
            before challenging <strong className="text-[#F8FAFC]">{level.boss.name}</strong>.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <label className="sr-only" htmlFor="arena-level-select">
            Switch level
          </label>
          <select
            id="arena-level-select"
            value={level.id}
            onChange={(e) => navigate(`/arena/${e.target.value}`)}
            className="min-h-[44px] w-full min-w-0 max-w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#10182B] px-3 py-2 font-mono text-xs text-[#F8FAFC] sm:min-h-[38px] sm:w-auto"
          >
            {levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id} · {l.title}
              </option>
            ))}
          </select>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/quest/${level.id}`)}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Lesson
          </Button>
          <Button
            variant="violet"
            size="sm"
            onClick={() => navigate(`/boss/${level.id}`)}
          >
            <Swords className="h-3.5 w-3.5" />
            Boss Battle
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {fullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Exercise Selector Strip */}
      <div className="sb-card mt-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <ProgressIndicator
              value={completedIndices.length}
              max={level.practice.length}
              label="Practical exercises verified (2/3 required for level XP)"
              tone="cyan"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isPracticed && nextPendingIdx !== -1 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleSelectExercise(nextPendingIdx)}
              >
                <span>Continue to Exercise 0{nextPendingIdx + 1}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
            {completedIndices.length >= 2 && (
              <Button variant="primary" size="sm" onClick={() => navigate(`/boss/${level.id}`)}>
                <Swords className="h-3.5 w-3.5" />
                <span>Challenge the Boss</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {level.practice.map((ex, idx) => {
            const done = completedIndices.includes(idx);
            const active = activeExerciseIdx === idx;
            return (
              <button
                key={ex.name + idx}
                type="button"
                onClick={() => handleSelectExercise(idx)}
                className={`flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-[36px] ${
                  active
                    ? 'border-[#22D3EE] bg-[#152038] text-[#F8FAFC]'
                    : 'border-[#A8B3CF]/18 bg-[#060A14]/65 text-[#A8B3CF] hover:text-[#F8FAFC]'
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

      {showFailureTip && (
        <ContextualNovaTip
          context="practice_fail"
          levelId={level.id}
          failureCount={Math.max(1, failureCount)}
          errorSummary={lastError || execResult?.stderr}
        />
      )}

      {/* MOBILE & TABLET WORKSPACE PANE SWITCHER */}
      <div
        role="tablist"
        aria-label="Coding arena workspace panes"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden"
      >
        {(
          [
            { id: 'problem', label: 'Problem' },
            { id: 'editor', label: 'Editor' },
            ...(runtimeInfo.runtimeKind !== 'non-coding'
              ? [
                  { id: 'output', label: 'Output' },
                  { id: 'tests', label: `Tests (${activeExercise.tests.length})` },
                ]
              : []),
            { id: 'hints', label: 'Hints' },
          ] as Array<{ id: 'problem' | 'editor' | 'output' | 'tests' | 'hints'; label: string }>
        ).map((tab) => {
          const isSelected = mobilePane === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setMobilePane(tab.id);
                if (tab.id === 'output') setBottomTab('console');
                if (tab.id === 'tests') setBottomTab('tests');
              }}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                  : 'border-[#A8B3CF]/20 bg-[#0B1222] text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* DESKTOP 3-PANEL IDE WORKSPACE: LEFT (Problem) | RIGHT (Editor) */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[0.95fr_1.25fr]">
        {/* LEFT PANEL: Problem Specification & Hints */}
        <section
          className={`sb-card min-w-0 flex-col justify-between space-y-5 p-4 sm:p-6 ${
            mobilePane === 'problem' || mobilePane === 'hints' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
                Exercise 0{activeExerciseIdx + 1} · {taskMeta.label} · {level.difficulty}
              </span>
              {level.topics && (
                <span className="font-mono text-[11px] text-[#A8B3CF]">
                  {level.topics}
                </span>
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                {activeExercise.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/90">
                {activeExercise.task}
              </p>
            </div>

            {/* Input / Output Format & Examples */}
            <div className="space-y-2 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-4 text-xs">
              <div className="font-mono font-semibold uppercase tracking-wider text-[#22D3EE]">
                Input & Output Examples
              </div>
              <div className="space-y-1.5 pt-1">
                {activeExercise.tests.map((test, tIdx) => (
                  <div
                    key={tIdx}
                    className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[#A8B3CF]/10 bg-[#10182B]/70 px-3 py-2 font-mono"
                  >
                    <span className="min-w-0 break-words text-[#A8B3CF]">
                      in:{' '}
                      <strong className="text-[#F8FAFC]">
                        {test.input || '(empty)'}
                      </strong>
                    </span>
                    <span className="min-w-0 break-words text-[#64F4C3]">out: {test.expected}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Constraints / Supplied Dataset / Pass Criterion */}
            {(level.pass || level.dataset || level.matrix || level.log) && (
              <div className="space-y-2 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/50 p-4 text-xs">
                {level.pass && (
                  <p className="m-0 text-[#F8FAFC]">
                    <strong className="text-[#FBBF24]">Constraints & Pass Rule:</strong>{' '}
                    {level.pass}
                  </p>
                )}
                {level.dataset && (
                  <p className="m-0 text-[#A8B3CF]">
                    <strong className="text-[#22D3EE]">Supplied Dataset:</strong>{' '}
                    {level.dataset}
                  </p>
                )}
                {level.matrix && (
                  <p className="m-0 text-[#A8B3CF]">
                    <strong className="text-[#22D3EE]">Matrix:</strong> {level.matrix}
                  </p>
                )}
                {level.log && level.log.length > 0 && (
                  <pre className="m-0 max-h-28 overflow-auto p-2.5 text-[11px]">
                    {level.log.join('\n')}
                  </pre>
                )}
              </div>
            )}

            {/* Hints & Worked Solution Controls */}
            <div className="flex flex-wrap gap-2 border-t border-[#A8B3CF]/15 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setShowHint((prev) => ({
                    ...prev,
                    [activeExerciseIdx]: !prev[activeExerciseIdx],
                  }))
                }
              >
                <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                {showHint[activeExerciseIdx] ? 'Hide Hint' : 'Hint'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setShowSolution((prev) => ({
                    ...prev,
                    [activeExerciseIdx]: !prev[activeExerciseIdx],
                  }))
                }
              >
                <Eye className="h-3.5 w-3.5 text-[#22D3EE]" />
                {showSolution[activeExerciseIdx] ? 'Hide Solution' : 'Worked Solution'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/quest/${level.id}`)}
              >
                <BookOpen className="h-3.5 w-3.5 text-[#64F4C3]" />
                Related Lesson
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/mentor?level=${level.id}`)}
              >
                <Bot className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Mentor
              </Button>
            </div>

            {showHint[activeExerciseIdx] && (
              <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-3.5 text-sm text-[#FDE68A]">
                <strong className="block font-mono text-xs uppercase text-[#FBBF24]">
                  Progressive Hint
                </strong>
                {activeExercise.hint}
              </div>
            )}

            {showSolution[activeExerciseIdx] && (
              <CodeBlock
                code={activeExercise.solution}
                language={level.language ?? 'Solution'}
                title="Worked Reference Solution"
              />
            )}
          </div>
        </section>

        {/* RIGHT PANEL: CodeMirror Editor or Non-Coding Structured Panel */}
        <section
          className={`sb-card min-w-0 flex-col justify-between space-y-4 p-4 sm:p-6 ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {runtimeInfo.runtimeKind === 'non-coding' ? (
            <NonCodingTaskPanel
              level={level}
              challenge={activeExercise}
              savedSubmission={savedSubmission}
              runtimeNotice={runtimeInfo.notice}
              isVerified={isPracticed}
              onSaveSubmission={(sub, verifyNow) => {
                onSaveSubmission(scratchKey, sub);
                if (verifyNow) {
                  saveArenaDraft(scratchKey, null);
                  onMarkPracticePassed(level.id, activeExerciseIdx);
                  showToast(
                    'Self-Assessment Verified',
                    `${activeExercise.name} (${level.id}) recorded.`,
                    'success'
                  );
                } else {
                  showToast('Draft Saved', 'Pending review draft stored locally.', 'info');
                }
              }}
            />
          ) : (
            <>
              {/* Editor Toolbar */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                    <Code2 className="h-4 w-4" />
                    <span>{level.language ?? 'Code Editor'}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Editor language"
                      value={selectedLang}
                      onChange={(e) =>
                        setSelectedLang(e.target.value as EditorLanguageId)
                      }
                      className="min-h-[40px] rounded-lg border border-[#A8B3CF]/20 bg-[#080D1A] px-2.5 py-1 font-mono text-[11px] text-[#F8FAFC] sm:min-h-[32px]"
                    >
                      {runtimeInfo.supportedLanguages.map((langId) => (
                        <option key={langId} value={langId}>
                          {LANGUAGE_LABELS[langId]}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Editor theme"
                      value={editorTheme}
                      onChange={(e) => setEditorTheme(e.target.value as EditorThemeId)}
                      className="min-h-[40px] rounded-lg border border-[#A8B3CF]/20 bg-[#080D1A] px-2.5 py-1 font-mono text-[11px] text-[#F8FAFC] sm:min-h-[32px]"
                    >
                      <option value="one-dark">One Dark</option>
                      <option value="midnight">Midnight Slate</option>
                    </select>

                    <select
                      aria-label="Editor font size"
                      value={fontSize}
                      onChange={(e) =>
                        setFontSize(Number(e.target.value) as 12 | 14 | 16)
                      }
                      className="min-h-[40px] rounded-lg border border-[#A8B3CF]/20 bg-[#080D1A] px-2 py-1 font-mono text-[11px] text-[#F8FAFC] sm:min-h-[32px]"
                    >
                      <option value={12}>12px</option>
                      <option value={14}>14px</option>
                      <option value={16}>16px</option>
                    </select>
                  </div>
                </div>

                {/* Sandbox capability notice */}
                <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-3.5 py-2 text-[11px] text-[#A8B3CF]">
                  {runtimeInfo.notice}
                </div>

                {pendingNovaSnippet && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#64F4C3]/35 bg-[#0A1F21] px-3.5 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#64F4C3]">
                        Code snippet ready from NOVA ({pendingNovaSnippet.language})
                      </div>
                      <div className="text-[11px] text-[#A8B3CF]">
                        Your current editor code stays untouched until you choose to insert it.
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          handleCodeChange(pendingNovaSnippet.code);
                          const mappedLang = pendingNovaSnippet.language.toLowerCase() as EditorLanguageId;
                          if (runtimeInfo.supportedLanguages.includes(mappedLang)) {
                            setSelectedLang(mappedLang);
                          }
                          setPendingNovaSnippet(null);
                          showToast('Snippet Inserted', 'Loaded NOVA example into the editor.', 'info');
                        }}
                      >
                        Insert Snippet
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPendingNovaSnippet(null)}
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                )}

                <CodeEditorPane
                  value={currentCode}
                  onChange={handleCodeChange}
                  language={selectedLang}
                  theme={editorTheme}
                  fontSize={fontSize}
                  minHeight={fullscreen ? '400px' : '320px'}
                  ariaLabel={`Code editor for ${activeExercise.name}`}
                />

                {/* Optional Custom Input (stdin) for Python / JS */}
                {(runtimeInfo.runtimeKind === 'python' ||
                  runtimeInfo.runtimeKind === 'javascript') && (
                  <div className="space-y-1">
                    <label
                      htmlFor="arena-custom-stdin"
                      className="block font-mono text-[11px] text-[#A8B3CF]"
                    >
                      Custom Standard Input (used by Run Code)
                    </label>
                    <textarea
                      id="arena-custom-stdin"
                      rows={2}
                      value={customStdin}
                      onChange={(e) => setCustomStdin(e.target.value)}
                      placeholder="Optional test input lines..."
                      className="w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 font-mono text-xs text-[#F8FAFC]"
                    />
                  </div>
                )}
              </div>

              {/* Editor Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#A8B3CF]/15 pt-4">
                <div className="flex flex-wrap gap-2">
                  {runtimeInfo.canExecuteInBrowser && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isRunning}
                      onClick={handleRunCode}
                    >
                      <Play className="h-3.5 w-3.5 text-[#22D3EE]" />
                      <span>{isRunning ? 'Running...' : 'Run Code'}</span>
                    </Button>
                  )}

                  <Button
                    variant="primary"
                    size="sm"
                    disabled={isRunning}
                    onClick={handleSubmitSolution}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {isRunning
                        ? 'Evaluating...'
                        : hasAutomatedTests
                        ? 'Submit Solution'
                        : 'Save & Check Submission'}
                    </span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCodes((prev) => ({
                        ...prev,
                        [scratchKey]: level.starter ?? '',
                      }));
                      setExecResult(null);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Code</span>
                  </Button>
                </div>

                <Button
                  variant={isPracticed ? 'gold' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    onTogglePractice(level.id, activeExerciseIdx);
                    showToast(
                      isPracticed ? 'Verification removed' : 'Exercise marked verified',
                      `${activeExercise.name} (${level.id})`,
                      isPracticed ? 'info' : 'success'
                    );
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isPracticed ? 'Verified (Undo)' : 'Mark Self-Checked'}</span>
                </Button>
              </div>
            </>
          )}
        </section>
      </div>

      {/* BOTTOM PANEL: Console, Test Cases, Expected vs Actual Output & Status */}
      {runtimeInfo.runtimeKind !== 'non-coding' && (
        <section
          className={`sb-card mt-5 min-w-0 p-4 sm:p-6 ${
            mobilePane === 'output' || mobilePane === 'tests' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8B3CF]/15 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBottomTab('tests');
                  setMobilePane('tests');
                }}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-[32px] ${
                  bottomTab === 'tests'
                    ? 'bg-[#17223B] text-[#64F4C3]'
                    : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                Test Cases ({activeExercise.tests.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setBottomTab('console');
                  setMobilePane('output');
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-[32px] ${
                  bottomTab === 'console'
                    ? 'bg-[#17223B] text-[#22D3EE]'
                    : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Console Output</span>
              </button>
            </div>

            {execResult && (
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-[#A8B3CF] tabular-nums">
                  {execResult.durationMs} ms
                </span>
                <span
                  className={`rounded-lg border px-2.5 py-0.5 font-semibold ${
                    STATUS_BADGE_CLASSES[execResult.overallStatus]
                  }`}
                >
                  {execResult.overallStatus}
                </span>
              </div>
            )}
          </div>

          {bottomTab === 'tests' ? (
            <div className="mt-4 space-y-2.5">
              {activeExercise.tests.map((test, idx) => {
                const res = execResult?.tests[idx];
                const executable = isExecutableTestCase(
                  test,
                  runtimeInfo.runtimeKind,
                  level.id
                );
                const status: ExecutionStatus =
                  res?.status ?? (executable ? 'Pending Review' : 'Pending Review');

                return (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3.5 font-mono text-xs sm:grid-cols-[auto_1fr_1fr_1fr_auto] sm:items-center"
                  >
                    <span className="font-bold text-[#A8B3CF]">#{idx + 1}</span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#A8B3CF]">INPUT</div>
                      <div className="break-words text-[#F8FAFC]">{test.input || '(empty)'}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#A8B3CF]">EXPECTED</div>
                      <div className="break-words text-[#64F4C3]">{test.expected}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#A8B3CF]">ACTUAL</div>
                      <div className="break-words text-[#F8FAFC]">
                        {res ? res.actual || '(empty)' : executable ? 'Not run yet' : 'Manual / Preview check'}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 justify-self-start rounded-lg border px-2.5 py-1 font-semibold sm:justify-self-end ${
                        STATUS_BADGE_CLASSES[status]
                      }`}
                    >
                      {status === 'Passed' ? (
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                      ) : status === 'Pending Review' || status === 'Time Limit Exceeded' ? (
                        <Clock className="h-3 w-3 shrink-0" />
                      ) : status === 'Unavailable' ? (
                        <AlertCircle className="h-3 w-3 shrink-0" />
                      ) : (
                        <XCircle className="h-3 w-3 shrink-0" />
                      )}
                      <span>{res ? status : executable ? 'Ready' : 'Manual Review'}</span>
                    </span>
                    {res?.error && (
                      <div className="sm:col-span-5 rounded-lg border border-[#FB7185]/30 bg-[#FB7185]/10 px-3 py-2 text-[#FDA4AF]">
                        {res.error}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {execResult ? (
                <>
                  {execResult.stdout && (
                    <pre className="m-0 max-h-48 overflow-auto font-mono text-xs text-[#A7F3D0]">
                      {execResult.stdout}
                    </pre>
                  )}
                  {execResult.stderr && (
                    <div className="rounded-xl border border-[#FB7185]/35 bg-[#FB7185]/10 p-3.5 font-mono text-xs text-[#FDA4AF]">
                      {execResult.stderr}
                    </div>
                  )}
                  {execResult.previewHtml && (
                    <div>
                      <div className="mb-1.5 font-mono text-xs text-[#22D3EE]">
                        Sandboxed HTML / CSS Preview
                      </div>
                      <iframe
                        sandbox=""
                        title={`${level.id} live preview`}
                        srcDoc={execResult.previewHtml}
                        className="h-56 w-full rounded-xl border border-[#A8B3CF]/20 bg-[#0B1120]"
                      />
                    </div>
                  )}
                  {!execResult.stdout &&
                    !execResult.stderr &&
                    !execResult.previewHtml && (
                      <p className="m-0 font-mono text-xs text-[#A8B3CF]">
                        No console output recorded.
                      </p>
                    )}
                </>
              ) : (
                <p className="m-0 font-mono text-xs text-[#A8B3CF]">
                  Click <strong>Run Code</strong> or <strong>Submit Solution</strong> above
                  to view execution output, errors, or preview rendering.
                </p>
              )}
            </div>
          )}

          <div className="mt-5 flex justify-end border-t border-[#A8B3CF]/15 pt-4">
            <Button variant="violet" onClick={() => navigate(`/boss/${level.id}`)}>
              <span>Proceed to Boss Battle: {level.boss.name}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>
      )}

      {/* P1 Interactive Clockkeeper Quick Preview */}
      {level.id === 'P1' && (
        <section className="sb-card mt-6 p-6">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
            Playable Quick-Check · 150 Demo XP
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
            Beat the Clockkeeper (Output Prediction)
          </h2>
          <p className="mt-1 text-sm text-[#A8B3CF]">
            Pass the P1 Knowledge Quest quiz (4/5+), solve at least 2 of 3 practice
            prompts, and answer both boss prompts accurately.
          </p>

          <form onSubmit={handleDemoSubmit} className="mt-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {CLOCKKEEPER_PUZZLES.map((p, idx) => (
                <div key={p.prompt} className="sb-surface p-4">
                  <label className="block text-sm text-[#F8FAFC]">
                    <span className="font-mono text-xs font-bold text-[#22D3EE]">
                      {idx < 3 ? `PRACTICE ${idx + 1}` : `BOSS ${idx - 2}`} · {p.name}
                    </span>
                    <span className="mt-1 block text-xs text-[#A8B3CF]">{p.prompt}</span>
                    <input
                      type="text"
                      autoComplete="off"
                      value={demoInputs[idx]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDemoInputs((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                      }}
                      className="mt-2 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] px-3 py-2 font-mono text-sm text-[#F8FAFC]"
                    />
                  </label>
                  {demoMarks[idx] && (
                    <div
                      className={`mt-1.5 font-mono text-xs ${
                        demoMarks[idx]!.hit ? 'text-[#64F4C3]' : 'text-[#FBBF24]'
                      }`}
                    >
                      {demoMarks[idx]!.text}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" variant="gold">
                Check Clockkeeper Challenge
              </Button>
              {demoMessage && (
                <span role="status" className="font-mono text-sm text-[#F8FAFC]">
                  {demoMessage}
                </span>
              )}
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
