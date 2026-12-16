import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  FolderOpen,
  HelpCircle,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Swords,
} from 'lucide-react';
import {
  getEarnedXp,
  getMissingPrerequisites,
  getWorldIndexForLevel,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
  worlds,
} from '../../data/loadCurriculum';
import { getWorldSnapshot } from '../../data/worldMetadata';
import type { LevelTabId, PracticalSubmission, UserProfile } from '../../types/curriculum';
import { resolveQuestEntryTab } from '../../utils/journeyEngine';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { KnowledgeQuestTab } from '../learn/KnowledgeQuestTab';
import { LearnTab } from '../learn/LearnTab';
import { OverviewTab } from '../learn/OverviewTab';
import { ResourcesTab } from '../learn/ResourcesTab';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { XpBar } from '../rpg/XpBar';
import { Button } from '../ui/Button';
import { InlinePaneFallback } from '../ui/LoadingSkeleton';
import { ProgressIndicator } from '../ui/ProgressIndicator';

const PracticeArenaTab = lazy(() =>
  import('../learn/PracticeArenaTab').then((m) => ({ default: m.PracticeArenaTab }))
);
const BossBattleTab = lazy(() =>
  import('../learn/BossBattleTab').then((m) => ({ default: m.BossBattleTab }))
);

interface LearningQuestPageProps {
  user: UserProfile;
  onVisitLesson: (id: string) => void;
  onRecordScore: (id: string, score: number, total?: number) => void;
  onTogglePractice: (levelId: string, exerciseIdx: number) => void;
  onMarkPracticePassed: (levelId: string, exerciseIdx: number) => void;
  onSaveSubmission: (key: string, submission: PracticalSubmission) => void;
  onToggleBossCleared: (levelId: string, cleared: boolean) => void;
  onMarkDemoCleared: () => void;
  onUpdateReadingProgress: (levelId: string, pct: number) => void;
  onToggleBookmark: (levelId: string) => void;
  onSaveNote: (levelId: string, note: string) => void;
  onSetLastSection: (levelId: string, tab: LevelTabId) => void;
  onSetFontSize: (size: 'sm' | 'md' | 'lg') => void;
}

const TABS: Array<{ id: LevelTabId; label: string; icon: typeof Compass }> = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'quiz', label: 'Knowledge Quest', icon: HelpCircle },
  { id: 'practice', label: 'Practice Arena', icon: Code2 },
  { id: 'boss', label: 'Boss Battle', icon: Swords },
  { id: 'resources', label: 'Resources', icon: FolderOpen },
];

export function LearningQuestPage({
  user,
  onVisitLesson,
  onRecordScore,
  onTogglePractice,
  onMarkPracticePassed,
  onSaveSubmission,
  onToggleBossCleared,
  onMarkDemoCleared,
  onUpdateReadingProgress,
  onToggleBookmark,
  onSaveNote,
  onSetLastSection,
  onSetFontSize,
}: LearningQuestPageProps) {
  const { levelId = 'P1' } = useParams();
  const navigate = useNavigate();

  const level = levelsById[levelId];
  const worldIndex = Math.max(0, getWorldIndexForLevel(levelId));
  const world = worlds[worldIndex];

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [weakReviewTopics, setWeakReviewTopics] = useState<string[]>([]);

  const entryResolution = useMemo(
    () => resolveQuestEntryTab(levelId, user),
    // Resolve once per level navigation so manual tab switches stay stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [levelId]
  );

  const [activeTab, setActiveTabState] = useState<LevelTabId>(entryResolution.entryTab);

  useEffect(() => {
    setActiveTabState(entryResolution.entryTab);
    setWeakReviewTopics([]);
  }, [entryResolution.entryTab, levelId]);

  const setActiveTab = (tab: LevelTabId) => {
    setActiveTabState(tab);
    if (level) onSetLastSection(level.id, tab);
  };

  const handleStartLearning = () => {
    setWeakReviewTopics([]);
    setLeftCollapsed(true);
    setRightCollapsed(true);
    setActiveTab('learn');
  };

  useEffect(() => {
    if (level) onVisitLesson(level.id);
  }, [level, onVisitLesson]);

  if (!level || !world) {
    return (
      <div className="sb-card p-6">
        <h1 className="text-2xl font-bold text-[#F8FAFC]">Quest not found</h1>
        <p className="mt-2 text-sm text-[#A8B3CF]">
          The requested level ID could not be found in Track B.
        </p>
        <Button variant="primary" className="mt-4" onClick={() => navigate('/worlds')}>
          Browse World Map
        </Button>
      </div>
    );
  }

  const worldSnapshot = getWorldSnapshot(worldIndex, user);
  const missing = getMissingPrerequisites(level.id, user);
  const earnedXp = getEarnedXp(user);
  const visited = user.visitedLessons.includes(level.id);
  const quizOk = hasPassedQuiz(level.id, user);
  const practiceOk = hasCompletedPractice(level.id, user);
  const bossOk = Boolean(user.bossCleared[level.id]);
  const levelVerified = isLevelCompleted(level.id, user);
  const focusMode = leftCollapsed && rightCollapsed;

  const toggleFocusMode = () => {
    if (focusMode) {
      setLeftCollapsed(false);
      setRightCollapsed(false);
    } else {
      setLeftCollapsed(true);
      setRightCollapsed(true);
    }
  };

  const gridColsClass =
    leftCollapsed && rightCollapsed
      ? 'lg:grid-cols-1'
      : leftCollapsed
      ? 'lg:grid-cols-[1fr_290px]'
      : rightCollapsed
      ? 'lg:grid-cols-[270px_1fr]'
      : 'lg:grid-cols-[270px_1fr_290px]';

  return (
    <div className="space-y-5 pb-10">
      {/* Top Workspace Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/worlds/${worldIndex}`)}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {world.name}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/worlds')}>
            Return to World Map
          </Button>
        </div>

        <div className="flex w-full items-center gap-2 lg:hidden">
          <label htmlFor="mobile-world-level-select" className="sr-only">
            Select level in {world.name}
          </label>
          <select
            id="mobile-world-level-select"
            value={level.id}
            onChange={(e) => navigate(`/quest/${e.target.value}`)}
            className="min-h-[44px] w-full min-w-0 max-w-full rounded-xl border border-[#A8B3CF]/25 bg-[#10182B] px-3 py-2 font-mono text-xs text-[#F8FAFC]"
          >
            {world.levelIds.map((id) => (
              <option key={id} value={id}>
                {id} · {levelsById[id]?.title}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setLeftCollapsed((c) => !c)}
          >
            {leftCollapsed ? (
              <>
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>Show World Sidebar</span>
              </>
            ) : (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>Hide World Sidebar</span>
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setRightCollapsed((c) => !c)}
          >
            {rightCollapsed ? (
              <>
                <PanelRightOpen className="h-3.5 w-3.5" />
                <span>Show Quest Sidebar</span>
              </>
            ) : (
              <>
                <PanelRightClose className="h-3.5 w-3.5" />
                <span>Hide Quest Sidebar</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 3-Column Learning Workspace */}
      <div className={`grid gap-6 lg:items-start ${gridColsClass}`}>
        {/* LEFT SIDEBAR: Current World, Illustration & Levels */}
        {!leftCollapsed && (
          <aside
            aria-label="World levels sidebar"
            className="sb-card hidden overflow-hidden lg:block"
          >
            <div className="relative h-32 w-full overflow-hidden">
              <WorldLandscape worldIndex={worldIndex} />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10182B] via-[#10182B]/40 to-transparent" />
              <div className="absolute right-4 bottom-2.5 left-4">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64F4C3]">
                  World 0{worldIndex + 1}
                </div>
                <div className="text-base font-bold text-[#F8FAFC]">{world.name}</div>
              </div>
            </div>

            <div className="space-y-4 p-4">
              <ProgressIndicator
                value={worldSnapshot.completedLevels}
                max={worldSnapshot.totalLevels}
                label={`World progress (${worldSnapshot.completedLevels}/${worldSnapshot.totalLevels})`}
              />

              <nav className="space-y-1.5" aria-label={`${world.name} levels`}>
                {world.levelIds.map((id) => {
                  const l = levelsById[id];
                  const isCurrent = id === level.id;
                  const done = isLevelCompleted(id, user);
                  const locked = getMissingPrerequisites(id, user).length > 0;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => navigate(`/quest/${id}`)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                        isCurrent
                          ? 'border-[#64F4C3] bg-[#17223B] text-[#F8FAFC]'
                          : 'border-transparent bg-[#080D1A]/60 text-[#A8B3CF] hover:border-[#22D3EE]/35 hover:text-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0 truncate">
                        <span className="mr-1.5 font-mono font-bold text-[#FBBF24]">
                          {id}
                        </span>
                        <span>{l?.title}</span>
                      </div>
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#64F4C3]" />
                      ) : locked ? (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                      ) : null}
                    </button>
                  );
                })}
              </nav>

              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => navigate('/worlds')}
              >
                Return to World Map
              </Button>
            </div>
          </aside>
        )}

        {/* CENTRAL WORKSPACE: Header + 6 Persistent Tabs */}
        <div className="min-w-0 space-y-5">
          {/* Level Banner & Quest Stage Pipeline */}
          <header className="sb-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="font-bold text-[#64F4C3]">{level.id}</span>
                <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                <span className="text-[#A8B3CF]">{level.world}</span>
                <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                <span className="text-[#A8B3CF]">{level.difficulty}</span>
                <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                <span className="font-bold tabular-nums text-[#FBBF24]">{level.xp} XP</span>
              </div>

              {levelVerified ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#64F4C3]">
                  <CheckCircle2 className="h-4 w-4" />
                  Level Verified & Complete
                </span>
              ) : missing.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#FBBF24]">
                  <Lock className="h-3.5 w-3.5" />
                  Study Preview (Needs {missing.join(', ')})
                </span>
              ) : null}
            </div>

            <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h1 className="m-0 break-words text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  {level.title}
                </h1>
                <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">{level.objective}</p>
              </div>
              <ContinueAdventureButton size="sm" compact />
            </div>

            {levelVerified && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#64F4C3]/30 bg-[#0A2220]/60 px-4 py-3 text-xs">
                <div className="min-w-0">
                  <strong className="text-[#64F4C3]">Level Verified & Complete</strong>
                  <span className="ml-2 text-[#A8B3CF]">
                    +{level.xp} XP credited to your Skill Passport.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={handleStartLearning}>
                    <span>Review Lesson</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveTab('practice')}
                  >
                    <span>Practise Again</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Stage flow indicator */}
            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[#A8B3CF]/12 pt-4 text-xs min-[360px]:grid-cols-2 sm:grid-cols-4">
              {[
                { id: 'learn' as const, label: '1. Study Notes', done: (user.readingProgress[level.id] ?? 0) >= 80 || visited },
                { id: 'quiz' as const, label: '2. Knowledge Quest', done: quizOk },
                { id: 'practice' as const, label: '3. Practice Arena', done: practiceOk },
                { id: 'boss' as const, label: '4. Boss Battle', done: bossOk },
              ].map((st) => {
                const isCurrentStage = activeTab === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveTab(st.id)}
                    className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors sm:min-h-[36px] ${
                      isCurrentStage
                        ? 'border-[#22D3EE] bg-[#152038] text-[#F8FAFC]'
                        : st.done
                        ? 'border-[#64F4C3]/30 bg-[#0B1222] text-[#64F4C3]'
                        : 'border-[#A8B3CF]/12 bg-[#0B1222] text-[#A8B3CF] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="truncate font-medium">{st.label}</span>
                    {st.done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#64F4C3]" />}
                  </button>
                );
              })}
            </div>
          </header>

          {/* 6 Level Navigation Tabs */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Level workspace tabs"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-[38px] ${
                    active
                      ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                      : 'border-[#A8B3CF]/15 bg-[#0B1222] text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {(activeTab === 'learn' || activeTab === 'quiz') && (
            <ContextualNovaTip context={activeTab} levelId={level.id} />
          )}

          {/* Active Tab Content */}
          <motion.div
            key={`${level.id}-${activeTab}`}
            initial={user.preferences.reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'overview' && (
              <OverviewTab
                level={level}
                user={user}
                onStartLearning={handleStartLearning}
                onContinueStage={(tab) => setActiveTab(tab)}
                onSelectLevel={(id) => navigate(`/quest/${id}`)}
              />
            )}

            {activeTab === 'learn' && (
              <LearnTab
                level={level}
                user={user}
                focusMode={focusMode}
                onToggleFocusMode={toggleFocusMode}
                onUpdateReadingProgress={(pct) =>
                  onUpdateReadingProgress(level.id, pct)
                }
                onToggleBookmark={() => onToggleBookmark(level.id)}
                onSaveNote={(note) => onSaveNote(level.id, note)}
                onSetFontSize={onSetFontSize}
                onProceedToQuiz={() => {
                  setWeakReviewTopics([]);
                  setActiveTab('quiz');
                }}
                weakReviewTopics={weakReviewTopics}
                onReturnToQuiz={() => {
                  setWeakReviewTopics([]);
                  setActiveTab('quiz');
                }}
              />
            )}

            {activeTab === 'quiz' && (
              <KnowledgeQuestTab
                level={level}
                user={user}
                onRecordScore={(id, score, total) => onRecordScore(id, score, total)}
                onProceedToPractice={() => setActiveTab('practice')}
                onReviewWeakTopics={(topics) => {
                  setWeakReviewTopics(topics);
                  setActiveTab('learn');
                }}
              />
            )}

            {activeTab === 'practice' && (
              <Suspense fallback={<InlinePaneFallback label="Preparing coding environment..." minHeight="360px" />}>
                <PracticeArenaTab
                  level={level}
                  user={user}
                  onTogglePractice={onTogglePractice}
                  onMarkPracticePassed={onMarkPracticePassed}
                  onSaveSubmission={onSaveSubmission}
                  onMarkDemoCleared={onMarkDemoCleared}
                  onProceedToBoss={() => setActiveTab('boss')}
                />
              </Suspense>
            )}

            {activeTab === 'boss' && (
              <Suspense fallback={<InlinePaneFallback label="Opening Boss Challenge arena..." minHeight="360px" />}>
                <BossBattleTab
                  level={level}
                  user={user}
                  onToggleBossCleared={onToggleBossCleared}
                  onSaveSubmission={onSaveSubmission}
                />
              </Suspense>
            )}

            {activeTab === 'resources' && <ResourcesTab level={level} />}
          </motion.div>
        </div>

        {/* RIGHT SIDEBAR: Character, XP, Checklist, Mentor & Quick Resources */}
        {!rightCollapsed && (
          <aside aria-label="Quest status sidebar" className="space-y-4">
            <div className="sb-card space-y-4 p-5">
              <div className="flex items-center gap-3">
                <PlayerAvatar
                  user={user}
                  size="md"
                  variant="half"
                  animationState={
                    activeTab === 'learn'
                      ? 'reading'
                      : activeTab === 'quiz'
                      ? 'thinking'
                      : activeTab === 'practice'
                      ? 'coding'
                      : activeTab === 'boss'
                      ? 'bossChallenge'
                      : 'idle'
                  }
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#F8FAFC]">
                    {user.name}
                  </div>
                  <div className="font-mono text-xs text-[#FBBF24] tabular-nums">
                    {earnedXp.toLocaleString()} XP Earned
                  </div>
                </div>
              </div>

              <XpBar user={user} compact />
            </div>

            <div className="sb-card space-y-3 p-5">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Quest Checklist · {level.id}
              </div>

              <ul className="m-0 list-none space-y-2 p-0 text-xs">
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A8B3CF]">Lesson Visited</span>
                  <span className={visited ? 'font-semibold text-[#64F4C3]' : 'text-[#A8B3CF]'}>
                    {visited ? 'Yes' : 'Pending'}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A8B3CF]">Knowledge Quest (4/5+)</span>
                  <span className={quizOk ? 'font-semibold text-[#64F4C3]' : 'text-[#FBBF24]'}>
                    {user.scores[level.id] ?? 0}/5
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A8B3CF]">Practice Arena (2/3+)</span>
                  <span className={practiceOk ? 'font-semibold text-[#64F4C3]' : 'text-[#FBBF24]'}>
                    {user.practiceDone[level.id]?.length ?? 0}/3
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A8B3CF]">Boss: {level.boss.name}</span>
                  <span className={bossOk ? 'font-semibold text-[#64F4C3]' : 'text-[#FBBF24]'}>
                    {bossOk ? 'Verified' : 'Pending'}
                  </span>
                </li>
              </ul>

              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/mentor?level=${level.id}`)}
              >
                <Bot className="h-4 w-4 text-[#64F4C3]" />
                <span>Ask AI Mentor</span>
              </Button>
            </div>

            <div className="sb-card space-y-2.5 p-5">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
                Recommended Resources
              </div>
              <div className="space-y-1.5">
                {level.sources.map((src) => {
                  let host = src;
                  try {
                    host = new URL(src).hostname.replace(/^www\./, '');
                  } catch {
                    host = src;
                  }
                  return (
                    <a
                      key={src}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-3 py-2 text-xs text-[#22D3EE] hover:border-[#22D3EE]"
                    >
                      <span className="truncate">{host}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
