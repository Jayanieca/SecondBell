import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Code2,
  Eye,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import {
  ACHIEVEMENTS,
  getMissingPrerequisites,
  getNextEligibleQuest,
  getWorldIndexForLevel,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levels,
  levelsById,
} from '../../data/loadCurriculum';
import type { Level, PracticalSubmission, UserProfile } from '../../types/curriculum';
import {
  classifyLevelRuntime,
  executeWorkspaceCode,
  isExecutableTestCase,
  type ExecutionBatchResult,
} from '../../utils/isolatedRunner';
import { computeLevelCompletionRewards } from '../../utils/journeyEngine';
import { classifyLevelTaskType } from '../../utils/taskClassification';
import { CodeEditorPane, type EditorLanguageId, type EditorThemeId } from '../arena/CodeEditorPane';
import { NonCodingTaskPanel } from '../arena/NonCodingTaskPanel';
import { BossIllustration } from '../artwork/BossIllustration';
import { CodeBlock } from '../learn/CodeBlock';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';
import { BossVictoryScreen } from './BossVictoryScreen';

interface BossBattleArenaProps {
  level: Level;
  user: UserProfile;
  onToggleBossCleared: (levelId: string, cleared: boolean) => void;
  onSaveSubmission?: (key: string, submission: PracticalSubmission) => void;
}

const WORLD_ARENA_THEMES = [
  'from-[#0D2B24] via-[#10182B] to-[#080D1A] border-[#64F4C3]/35',
  'from-[#0F2442] via-[#10182B] to-[#080D1A] border-[#22D3EE]/35',
  'from-[#281E12] via-[#10182B] to-[#080D1A] border-[#FBBF24]/35',
  'from-[#26142D] via-[#10182B] to-[#080D1A] border-[#F472B6]/35',
  'from-[#1E143B] via-[#10182B] to-[#080D1A] border-[#8B5CF6]/40',
  'from-[#2B2010] via-[#10182B] to-[#080D1A] border-[#FBBF24]/45',
];

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function BossBattleArena({
  level,
  user,
  onToggleBossCleared,
  onSaveSubmission,
}: BossBattleArenaProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { saveArenaDraft, incrementArenaFailure, setCelebrating, markCelebrationSeen } =
    useLearningJourney();

  const worldIdx = Math.max(0, getWorldIndexForLevel(level.id));
  const arenaTheme = WORLD_ARENA_THEMES[worldIdx] ?? WORLD_ARENA_THEMES[0];
  const runtimeInfo = useMemo(() => classifyLevelRuntime(level), [level]);
  const taskMeta = useMemo(
    () => classifyLevelTaskType(level, level.boss.task),
    [level]
  );
  const submissionKey = `boss-${level.id}`;
  const savedSub = user.arenaSubmissions[submissionKey];
  const savedDraft = user.arenaDrafts?.[submissionKey];

  const [code, setCode] = useState<string>(
    savedDraft?.code ?? savedSub?.code ?? level.starter ?? ''
  );
  const [editorLanguage, setEditorLanguage] = useState<EditorLanguageId>(
    runtimeInfo.defaultEditorLanguage
  );
  const [editorTheme, setEditorTheme] = useState<EditorThemeId>('one-dark');
  const [mobilePane, setMobilePane] = useState<'brief' | 'editor'>('editor');
  const [isRunning, setIsRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionBatchResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [introDismissed, setIntroDismissed] = useState(false);
  const [bossState, setBossState] = useState<'idle' | 'hit' | 'defeated'>(
    user.bossCleared[level.id] ? 'defeated' : 'idle'
  );
  const [energyBurstMsg, setEnergyBurstMsg] = useState<string | null>(null);
  const [checkedCriteria, setCheckedCriteria] = useState<boolean[]>(() =>
    level.boss.tests.map(() => Boolean(user.bossCleared[level.id]))
  );

  const beforeUserRef = useRef<UserProfile | null>(null);
  const defeatLockRef = useRef(false);
  const draftTimerRef = useRef<number | null>(null);

  // Optional Timed vs Untimed Learning Mode
  const defaultDurationSec = level.id === 'I8' ? 45 * 60 : 15 * 60;
  const [timedMode, setTimedMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(defaultDurationSec);

  const cleared = Boolean(user.bossCleared[level.id]);
  const [newlyDefeated, setNewlyDefeated] = useState(false);
  const celebrationKey = `boss:${level.id}`;
  const celebrationAlreadySeen = Boolean(user.seenCelebrations?.includes(celebrationKey));

  useEffect(() => {
    const nextSub = user.arenaSubmissions[`boss-${level.id}`];
    const nextDraft = user.arenaDrafts?.[`boss-${level.id}`];
    setCode(nextDraft?.code ?? nextSub?.code ?? level.starter ?? '');
    setEditorLanguage(runtimeInfo.defaultEditorLanguage);
    setExecResult(null);
    setShowHint(false);
    setShowSolution(false);
    setIntroDismissed(Boolean(user.bossCleared[level.id]));
    setEnergyBurstMsg(null);
    setBossState(user.bossCleared[level.id] ? 'defeated' : 'idle');
    setCheckedCriteria(level.boss.tests.map(() => Boolean(user.bossCleared[level.id])));
    setSecondsLeft(level.id === 'I8' ? 45 * 60 : 15 * 60);
    setNewlyDefeated(false);
    beforeUserRef.current = null;
    defeatLockRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id]);

  useEffect(() => {
    const shouldCelebrate = newlyDefeated || (cleared && !celebrationAlreadySeen);
    setCelebrating(shouldCelebrate);
    if (cleared && !celebrationAlreadySeen) {
      markCelebrationSeen(celebrationKey);
    }
    return () => setCelebrating(false);
  }, [newlyDefeated, cleared, celebrationAlreadySeen, celebrationKey, markCelebrationSeen, setCelebrating]);

  useEffect(() => {
    return () => {
      if (draftTimerRef.current) window.clearTimeout(draftTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!timedMode || user.bossCleared[level.id]) return;
    if (secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timedMode, secondsLeft, user.bossCleared, level.id]);

  const missing = getMissingPrerequisites(level.id, user);
  const quizOk = hasPassedQuiz(level.id, user);
  const arenaOk = hasCompletedPractice(level.id, user);
  const levelCompletedNow = isLevelCompleted(level.id, user);
  const failureCount = savedDraft?.failureCount ?? 0;
  const lastError = savedDraft?.lastError;

  const executableCount = level.boss.tests.filter((t) =>
    isExecutableTestCase(t, runtimeInfo.runtimeKind, level.id)
  ).length;
  const hasAutomatedBossTests =
    runtimeInfo.canExecuteInBrowser && executableCount > 0;

  // Compute Boss Shield Integrity % (0% = defeated)
  const totalBossTests = Math.max(1, level.boss.tests.length);
  const passedCount = cleared
    ? totalBossTests
    : execResult
    ? execResult.tests.filter((t) => t.status === 'Passed').length
    : checkedCriteria.filter(Boolean).length;
  const bossIntegrityPct = Math.max(
    0,
    Math.round(((totalBossTests - passedCount) / totalBossTests) * 100)
  );
  const playerReadinessPct = Math.round(
    ((Number(missing.length === 0) + Number(quizOk) + Number(arenaOk)) / 3) * 100
  );

  // Compute rewards & newly unlocked downstream levels idempotently
  const fallbackBeforeUser = useMemo<UserProfile>(
    () => ({
      ...user,
      bossCleared: { ...user.bossCleared, [level.id]: false },
      demo: level.id === 'P1' ? false : user.demo,
    }),
    [user, level.id]
  );

  const rewards = useMemo(() => {
    if (!cleared) return undefined;
    const beforeSnapshot = beforeUserRef.current ?? fallbackBeforeUser;
    return computeLevelCompletionRewards(beforeSnapshot, user, level.id);
  }, [cleared, fallbackBeforeUser, level.id, user]);

  const newlyUnlockedLevelIds = rewards?.newlyUnlockedLevelIds ?? [];

  const unlockedAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.isUnlocked(user)),
    [user]
  );

  const nextEligibleId = getNextEligibleQuest(user);
  const nextLevel = levelsById[nextEligibleId];

  const handleCodeChange = (val: string) => {
    setCode(val);
    if (draftTimerRef.current) window.clearTimeout(draftTimerRef.current);
    draftTimerRef.current = window.setTimeout(() => {
      saveArenaDraft(submissionKey, {
        key: submissionKey,
        code: val,
        language: level.language ?? editorLanguage,
        updatedAt: new Date().toISOString(),
        failureCount: savedDraft?.failureCount ?? 0,
        lastError: savedDraft?.lastError,
      });
    }, 450);
  };

  const triggerBossDefeat = () => {
    if (defeatLockRef.current && cleared) return;
    defeatLockRef.current = true;
    beforeUserRef.current = user;
    setBossState('defeated');
    setNewlyDefeated(true);
    markCelebrationSeen(celebrationKey);
    saveArenaDraft(submissionKey, null);
    if (!cleared) {
      onToggleBossCleared(level.id, true);
    }
    showToast(
      `Guardian Defeated: ${level.boss.name}`,
      quizOk && arenaOk
        ? `${level.id} verified! +${level.xp} XP added to your ledger.`
        : `Guardian verified! Finish Knowledge Check (4/5+) & Practice (2/3) to claim +${level.xp} XP.`,
      'success'
    );
  };

  const handleRunBossStrike = async () => {
    if (isRunning) return;
    if (!code.trim()) {
      showToast(
        'Enter your solution first',
        'Write your implementation in the battle editor before striking.',
        'warning'
      );
      return;
    }

    setIsRunning(true);
    setEnergyBurstMsg(null);
    const result = await executeWorkspaceCode({
      level,
      code,
      customStdin: level.boss.tests[0]?.input ?? '',
      tests: level.boss.tests,
      runTests: true,
    });
    setIsRunning(false);
    setExecResult(result);

    const passedTests = result.tests.filter((t) => t.status === 'Passed').length;

    if (onSaveSubmission) {
      onSaveSubmission(submissionKey, {
        code,
        language: level.language ?? editorLanguage,
        status: result.overallStatus === 'Unavailable' ? 'Pending Review' : result.overallStatus,
        updatedAt: new Date().toISOString(),
      });
    }

    if (result.overallStatus === 'Passed' && result.tests.length > 0) {
      setEnergyBurstMsg(`Direct Hit! All ${result.tests.length} boss criteria verified!`);
      setCheckedCriteria(level.boss.tests.map(() => true));
      triggerBossDefeat();
    } else if (passedTests > 0) {
      setBossState('hit');
      incrementArenaFailure(
        submissionKey,
        `${passedTests}/${result.tests.length} boss test cases passed`,
        code,
        level.language ?? editorLanguage
      );
      if (failureCount + 1 >= 2) setShowHint(true);
      setEnergyBurstMsg(
        `Energy Strike! ${passedTests}/${result.tests.length} boss test cases passed — refine the remaining edge case.`
      );
      window.setTimeout(() => setBossState('idle'), 900);
    } else if (result.overallStatus === 'Unavailable') {
      setEnergyBurstMsg(
        result.stderr ||
          'Browser sandbox unavailable offline — review output locally and verify below.'
      );
    } else {
      setBossState('idle');
      const failedCase = result.tests.find((t) => t.status !== 'Passed');
      const errMsg =
        result.stderr ||
        failedCase?.error ||
        (failedCase ? `Expected ${failedCase.expected}, got ${failedCase.actual || '(empty)'}` : result.overallStatus);
      incrementArenaFailure(
        submissionKey,
        errMsg,
        code,
        level.language ?? editorLanguage
      );
      if (failureCount + 1 >= 2) setShowHint(true);
      setEnergyBurstMsg(
        result.stderr
          ? 'Syntax or runtime issue detected — review the feedback below and retry with no XP penalty.'
          : 'Not quite there yet — inspect Expected vs Actual output below and revise your approach.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* THEMED BOSS ARENA BANNER & BATTLE HUD */}
      <section className={`sb-card bg-gradient-to-br p-5 sm:p-7 ${arenaTheme}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-[#C4B5FD]">
              <Swords className="h-3.5 w-3.5" />
              <span>Challenge Mode · {level.id} · {taskMeta.label}</span>
            </span>
            <span className="text-[#A8B3CF]/50" aria-hidden="true">·</span>
            <span className="font-bold tabular-nums text-[#FBBF24]">
              +{level.xp} XP
            </span>
          </div>

          {/* Optional Timer Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTimedMode((prev) => !prev);
                setSecondsLeft(defaultDurationSec);
              }}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-[34px] ${
                timedMode
                  ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                  : 'border-[#A8B3CF]/20 bg-[#060A14]/70 text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>
                {timedMode ? `Timed · ${formatTimer(secondsLeft)}` : 'Untimed Learning Mode'}
              </span>
            </button>
          </div>
        </div>

        {/* Combatants Stage */}
        <div className="mt-5 grid items-center gap-4 sm:mt-6 sm:gap-6 md:grid-cols-[1fr_auto_1fr]">
          {/* Challenger Side */}
          <div className="min-w-0 rounded-2xl border border-[#64F4C3]/22 bg-[#060A14]/78 p-3.5 sm:p-4">
            <div className="flex items-center gap-3">
              <PlayerAvatar
                user={user}
                size="md"
                variant="half"
                animationState={cleared ? 'questComplete' : 'bossChallenge'}
                showBadge
              />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64F4C3]">
                  Challenger · {user.playerId}
                </div>
                <div className="truncate text-base font-bold text-[#F8FAFC] sm:text-lg">{user.name}</div>
                <div className="truncate text-xs text-[#A8B3CF]">{user.role}</div>
              </div>
            </div>

            <div className="mt-3.5 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#A8B3CF]">QUEST READINESS</span>
                <span className="font-bold text-[#64F4C3] tabular-nums">
                  {playerReadinessPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#152038]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#64F4C3] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: `${Math.max(8, playerReadinessPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* VS Emblem */}
          <div className="flex flex-row items-center justify-center gap-2 text-center md:flex-col md:gap-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FBBF24]/40 bg-[#152038] font-mono text-xs font-bold text-[#FBBF24] sm:h-11 sm:w-11">
              VS
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#A8B3CF]">
              {level.language ?? 'Quest'}
            </span>
          </div>

          {/* Boss Side */}
          <div className="min-w-0 rounded-2xl border border-[#8B5CF6]/30 bg-[#060A14]/78 p-3.5 sm:p-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <BossIllustration
                levelId={level.id}
                bossName={level.boss.name}
                state={bossState}
                className="h-20 w-20 shrink-0 sm:h-24 sm:w-24"
              />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#C4B5FD]">
                  Boss Guardian
                </div>
                <h1 className="m-0 break-words text-lg font-bold text-[#F8FAFC] sm:text-2xl">
                  {level.boss.name}
                </h1>
                <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                  {cleared
                    ? 'Guardian Defeated'
                    : `${totalBossTests - passedCount} criteria remaining`}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#A8B3CF]">BOSS SHIELD INTEGRITY</span>
                <span className="font-bold text-[#FBBF24] tabular-nums">
                  {bossIntegrityPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#152038]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB7185] via-[#FBBF24] to-[#8B5CF6] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: `${bossIntegrityPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Energy Feedback Banner */}
        {energyBurstMsg && (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
              cleared
                ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10 text-[#64F4C3]'
                : 'border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#F8FAFC]'
            }`}
          >
            <Zap className="h-4 w-4 shrink-0 text-[#FBBF24]" />
            <span>{energyBurstMsg}</span>
          </div>
        )}

        {/* Timed Challenge Notice (Non-punitive) */}
        {timedMode && secondsLeft === 0 && !cleared && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-4 py-2.5 text-xs text-[#FDE68A]">
            <span>
              Timer elapsed — no XP penalty! Take your time finishing cleanly or reset the
              timer.
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSecondsLeft(defaultDurationSec)}
            >
              Restart Timer
            </Button>
          </div>
        )}

        {/* Skippable Short Encounter Briefing */}
        {!introDismissed && !cleared && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8B5CF6]/35 bg-[#120E24]/85 px-4 py-2.5 text-xs">
            <span className="text-[#E9D5FF]">
              <strong className="font-mono uppercase text-[#C4B5FD]">Encounter Brief:</strong>{' '}
              Apply your {level.title} concepts to pass all {level.boss.tests.length} verification
              criteria against <strong>{level.boss.name}</strong>.
            </span>
            <button
              type="button"
              onClick={() => setIntroDismissed(true)}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#A8B3CF] hover:text-[#F8FAFC]"
            >
              <span>Skip Brief</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Readiness Breakdown */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3 text-xs">
            <div className="font-mono text-[#A8B3CF]">PREREQUISITES</div>
            <div
              className={`mt-1 font-semibold ${
                missing.length === 0 ? 'text-[#64F4C3]' : 'text-[#FBBF24]'
              }`}
            >
              {missing.length === 0 ? 'All prerequisites met' : `Needs ${missing.join(', ')}`}
            </div>
          </div>
          <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3 text-xs">
            <div className="font-mono text-[#A8B3CF]">KNOWLEDGE QUEST</div>
            <div
              className={`mt-1 font-semibold ${quizOk ? 'text-[#64F4C3]' : 'text-[#FBBF24]'}`}
            >
              {quizOk ? `Passed (${user.scores[level.id]}/5)` : 'Requires 4/5+ quiz'}
            </div>
          </div>
          <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3 text-xs">
            <div className="font-mono text-[#A8B3CF]">CODING ARENA</div>
            <div
              className={`mt-1 font-semibold ${arenaOk ? 'text-[#64F4C3]' : 'text-[#FBBF24]'}`}
            >
              {arenaOk
                ? `Verified (${user.practiceDone[level.id]?.length ?? 0}/3)`
                : 'Requires 2/3 exercises'}
            </div>
          </div>
        </div>
      </section>

      {!cleared && failureCount > 0 && (
        <ContextualNovaTip
          context="practice_fail"
          levelId={level.id}
          failureCount={failureCount}
          errorSummary={lastError || execResult?.stderr}
        />
      )}

      {/* VICTORY SCREEN (Shown once boss is defeated) */}
      {cleared && (
        <BossVictoryScreen
          level={level}
          user={user}
          levelCompletedNow={levelCompletedNow}
          quizOk={quizOk}
          practiceOk={arenaOk}
          unlockedAchievements={unlockedAchievements}
          newlyUnlockedLevelIds={newlyUnlockedLevelIds}
          nextLevelTitle={nextLevel ? `${nextLevel.id} · ${nextLevel.title}` : undefined}
          rewards={rewards}
          onContinueJourney={() =>
            navigate(nextLevel ? `/quest/${nextLevel.id}` : '/roadmap')
          }
          onReviewSolution={() => setShowSolution(true)}
          onReturnToMap={() => navigate('/worlds')}
        />
      )}

      {/* MOBILE / TABLET PANE SWITCHER */}
      <div
        role="tablist"
        aria-label="Boss battle workspace view"
        className="flex items-center gap-2 lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'brief'}
          onClick={() => setMobilePane('brief')}
          className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors ${
            mobilePane === 'brief'
              ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
              : 'border-[#A8B3CF]/20 bg-[#0B1222] text-[#A8B3CF]'
          }`}
        >
          Brief &amp; Cases ({level.boss.tests.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'editor'}
          onClick={() => setMobilePane('editor')}
          className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors ${
            mobilePane === 'editor'
              ? 'border-[#8B5CF6] bg-[#152038] text-[#C4B5FD]'
              : 'border-[#A8B3CF]/20 bg-[#0B1222] text-[#A8B3CF]'
          }`}
        >
          Battle Console
        </button>
      </div>

      {/* BOSS CHALLENGE SPECIFICATION & BATTLE WORKSPACE */}
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.15fr]">
        {/* Left: Mission Brief, Criteria, Hints & Solution */}
        <section
          className={`sb-card min-w-0 space-y-5 p-4 sm:p-6 ${
            mobilePane === 'brief' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              Boss Task Specification
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">{level.boss.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/90">
              {level.boss.task}
            </p>
          </div>

          {(level.pass || level.assessment) && (
            <div className="rounded-xl border border-[#64F4C3]/20 bg-[#17223B]/65 p-4 text-xs">
              {level.pass && (
                <p className="m-0 text-[#F8FAFC]">
                  <strong className="text-[#64F4C3]">Pass Criterion:</strong> {level.pass}
                </p>
              )}
              {level.assessment && (
                <p className="mt-1.5 mb-0 text-[#A8B3CF]">{level.assessment}</p>
              )}
            </div>
          )}

          {/* Verification Criteria List */}
          <div>
            <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#A8B3CF]">
              Boss Verification Cases ({level.boss.tests.length})
            </div>
            <div className="space-y-2">
              {level.boss.tests.map((test, idx) => {
                const evalRes = execResult?.tests[idx];
                const isCasePassed =
                  cleared ||
                  evalRes?.status === 'Passed' ||
                  checkedCriteria[idx];

                return (
                  <div
                    key={idx}
                    className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs transition-colors ${
                      isCasePassed
                        ? 'border-[#64F4C3]/40 bg-[#0F2928]/50'
                        : evalRes?.status === 'Failed' ||
                          evalRes?.status === 'Runtime Error' ||
                          evalRes?.status === 'Compilation Error'
                        ? 'border-[#FB7185]/45 bg-[#2A121C]/60'
                        : 'border-[#A8B3CF]/15 bg-[#080D1A]/75'
                    }`}
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words text-[#A8B3CF]">
                        Input: <strong className="text-[#F8FAFC]">{test.input || '(empty)'}</strong>
                      </span>
                      <span className="min-w-0 break-words text-[#64F4C3]">Expected: {test.expected}</span>
                    </div>
                    {evalRes && (
                      <div className="mt-1.5 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/10 pt-1.5 text-[11px]">
                        <span className="min-w-0 break-words text-[#A8B3CF]">
                          Actual:{' '}
                          <span className="text-[#F8FAFC]">{evalRes.actual || '(empty)'}</span>
                        </span>
                        <span
                          className={`font-bold ${
                            evalRes.status === 'Passed'
                              ? 'text-[#64F4C3]'
                              : evalRes.status === 'Pending Review'
                              ? 'text-[#FBBF24]'
                              : 'text-[#FB7185]'
                          }`}
                        >
                          {evalRes.status}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 border-t border-[#A8B3CF]/15 pt-4">
            <Button variant="secondary" size="sm" onClick={() => setShowHint((v) => !v)}>
              <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
              {showHint ? 'Hide Boss Hint' : 'Reveal Boss Hint'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setShowSolution((v) => !v)}>
              <Eye className="h-3.5 w-3.5 text-[#22D3EE]" />
              {showSolution ? 'Hide Worked Solution' : 'Worked Solution'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/arena/${level.id}`)}
            >
              <Code2 className="h-3.5 w-3.5" />
              Open Coding Arena
            </Button>
          </div>

          {showHint && (
            <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-4 text-sm text-[#FDE68A]">
              <strong className="block font-mono text-xs uppercase text-[#FBBF24]">
                Tactical Hint
              </strong>
              {level.boss.hint}
            </div>
          )}

          {showSolution && (
            <CodeBlock
              code={level.boss.solution}
              language={level.language ?? 'Solution'}
              title={`${level.boss.name} Worked Solution`}
            />
          )}
        </section>

        {/* Right: Battle Editor or Structured Rubric Workspace */}
        <section
          className={`sb-card min-w-0 flex-col justify-between space-y-4 p-4 sm:p-6 ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {runtimeInfo.runtimeKind === 'non-coding' ? (
            <NonCodingTaskPanel
              level={level}
              challenge={level.boss}
              savedSubmission={savedSub}
              runtimeNotice={runtimeInfo.notice}
              isVerified={cleared}
              onSaveSubmission={(sub, verifyNow) => {
                onSaveSubmission?.(submissionKey, sub);
                if (verifyNow) {
                  triggerBossDefeat();
                } else {
                  showToast('Boss draft saved', 'Complete all checklist criteria to defeat boss.', 'info');
                }
              }}
            />
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                    <Flame className="h-4 w-4 text-[#FBBF24]" />
                    Boss Battle Console ({level.language})
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Boss editor theme"
                      value={editorTheme}
                      onChange={(e) => setEditorTheme(e.target.value as EditorThemeId)}
                      className="rounded-lg border border-[#A8B3CF]/20 bg-[#080D1A] px-2.5 py-1 font-mono text-[11px] text-[#F8FAFC]"
                    >
                      <option value="one-dark">One Dark</option>
                      <option value="midnight">Midnight Slate</option>
                    </select>
                  </div>
                </div>

                {!hasAutomatedBossTests && (
                  <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-3 text-xs text-[#FDE68A]">
                    {runtimeInfo.notice}
                  </div>
                )}

                <CodeEditorPane
                  value={code}
                  onChange={handleCodeChange}
                  language={editorLanguage}
                  theme={editorTheme}
                  minHeight="280px"
                  ariaLabel={`Boss battle editor for ${level.boss.name}`}
                />

                {/* Console / Error Feedback */}
                {execResult && (execResult.stdout || execResult.stderr || execResult.previewHtml) && (
                  <div className="space-y-2 rounded-xl border border-[#A8B3CF]/20 bg-[#060A14] p-3.5 font-mono text-xs">
                    <div className="flex items-center justify-between text-[#A8B3CF]">
                      <span className="inline-flex items-center gap-1.5">
                        <Terminal className="h-3.5 w-3.5 text-[#22D3EE]" />
                        Battle Output ({execResult.durationMs} ms)
                      </span>
                      <span
                        className={
                          execResult.overallStatus === 'Passed'
                            ? 'text-[#64F4C3]'
                            : execResult.overallStatus === 'Pending Review'
                            ? 'text-[#FBBF24]'
                            : 'text-[#FB7185]'
                        }
                      >
                        {execResult.overallStatus}
                      </span>
                    </div>
                    {execResult.stdout && (
                      <pre className="m-0 max-h-36 overflow-auto border-0 bg-transparent p-0 text-xs text-[#A7F3D0]">
                        {execResult.stdout}
                      </pre>
                    )}
                    {execResult.stderr && (
                      <div className="rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 p-2.5 text-[#FDA4AF]">
                        {execResult.stderr}
                      </div>
                    )}
                    {execResult.previewHtml && (
                      <iframe
                        sandbox=""
                        title={`${level.id} live preview`}
                        srcDoc={execResult.previewHtml}
                        className="h-44 w-full rounded-lg border border-[#A8B3CF]/20 bg-[#0B1120]"
                      />
                    )}
                  </div>
                )}

                {/* Manual Criterion Verification for Non-Automated / Descriptive Bosses */}
                {(!hasAutomatedBossTests || execResult?.overallStatus === 'Unavailable') && (
                  <div className="space-y-2 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/70 p-3.5">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#FBBF24]">
                      Self-Verify Boss Criteria (After Drafting & Testing Locally)
                    </div>
                    {level.boss.tests.map((test, idx) => (
                      <label
                        key={idx}
                        className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-xs text-[#F8FAFC] hover:bg-[#10182B]/60"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(checkedCriteria[idx])}
                          onChange={(e) =>
                            setCheckedCriteria((prev) =>
                              level.boss.tests.map((_, i) =>
                                i === idx ? e.target.checked : Boolean(prev[i])
                              )
                            )
                          }
                          className="mt-0.5 shrink-0"
                        />
                        <span className="min-w-0 break-words">
                          {test.input ? `${test.input} → ` : ''}
                          {test.expected}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#A8B3CF]/15 pt-4">
                <div className="flex flex-wrap gap-2">
                  {runtimeInfo.canExecuteInBrowser && (
                    <Button
                      variant="primary"
                      disabled={isRunning}
                      onClick={handleRunBossStrike}
                    >
                      <Play className="h-4 w-4" />
                      <span>
                        {isRunning
                          ? 'Executing...'
                          : hasAutomatedBossTests
                          ? 'Submit & Strike Boss'
                          : 'Run in Sandbox'}
                      </span>
                    </Button>
                  )}

                  {(!hasAutomatedBossTests || execResult?.overallStatus === 'Unavailable') && (
                    <Button
                      variant={cleared ? 'gold' : 'violet'}
                      disabled={
                        !cleared &&
                        (code.trim().length < 10 || !checkedCriteria.every(Boolean))
                      }
                      onClick={() => {
                        if (cleared) {
                          onToggleBossCleared(level.id, false);
                          setBossState('idle');
                        } else {
                          onSaveSubmission?.(submissionKey, {
                            code,
                            language: level.language ?? editorLanguage,
                            status: 'Self-Assessed',
                            checklist: checkedCriteria,
                            updatedAt: new Date().toISOString(),
                          });
                          triggerBossDefeat();
                        }
                      }}
                    >
                      {cleared ? (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>Boss Verified (Undo)</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="h-4 w-4" />
                          <span>Confirm Self-Review & Defeat Boss</span>
                        </>
                      )}
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCode(level.starter ?? '');
                      setExecResult(null);
                      setEnergyBurstMsg(null);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
