import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Swords,
} from 'lucide-react';
import {
  getMissingPrerequisites,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
} from '../../data/loadCurriculum';
import type { Level, LevelTabId, UserProfile } from '../../types/curriculum';
import { getQuestStageTarget } from '../../utils/guidedJourney';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { Button } from '../ui/Button';

interface OverviewTabProps {
  level: Level;
  user: UserProfile;
  onStartLearning: () => void;
  onContinueStage?: (tab: LevelTabId) => void;
  onSelectLevel: (id: string) => void;
}

export function OverviewTab({
  level,
  user,
  onStartLearning,
  onContinueStage,
  onSelectLevel,
}: OverviewTabProps) {
  const missing = getMissingPrerequisites(level.id, user);
  const completed = isLevelCompleted(level.id, user);
  const visited = user.visitedLessons.includes(level.id);
  const quizOk = hasPassedQuiz(level.id, user);
  const practiceOk = hasCompletedPractice(level.id, user);
  const bossOk = Boolean(user.bossCleared[level.id]);
  const stageTarget = getQuestStageTarget(level.id, user);
  const hasAnyProgress =
    visited ||
    Object.hasOwn(user.scores ?? {}, level.id) ||
    (user.practiceDone[level.id]?.length ?? 0) > 0 ||
    bossOk;

  return (
    <div className="space-y-6">
      <section className="sb-card space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="font-bold text-[#64F4C3]">{level.id}</span>
              <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
              <span className="text-[#A8B3CF]">{level.difficulty}</span>
              <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
              <span className="font-bold tabular-nums text-[#FBBF24]">{level.xp} XP</span>
              {level.language && (
                <>
                  <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                  <span className="text-[#22D3EE]">{level.language}</span>
                </>
              )}
              {level.badge && (
                <>
                  <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                  <span className="text-[#FBBF24]">Badge: {level.badge}</span>
                </>
              )}
            </div>
            <h2 className="text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
              {level.title}
            </h2>
            <p className="m-0 text-sm leading-relaxed text-[#A8B3CF] sm:text-base">
              {level.objective}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {completed ? (
              <>
                <Button variant="secondary" size="lg" onClick={onStartLearning}>
                  <BookOpen className="h-4 w-4" />
                  <span>Review Lesson</span>
                </Button>
                {onContinueStage && (
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => onContinueStage('practice')}
                  >
                    <span>Practise Again</span>
                  </Button>
                )}
                <ContinueAdventureButton size="lg" compact />
              </>
            ) : onContinueStage && stageTarget.tab && stageTarget.tab !== 'learn' ? (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onContinueStage(stageTarget.tab!)}
                >
                  <span>{stageTarget.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="lg" onClick={onStartLearning}>
                  <BookOpen className="h-4 w-4" />
                  <span>Review Notes</span>
                </Button>
              </>
            ) : (
              <Button variant="primary" size="lg" onClick={onStartLearning}>
                <BookOpen className="h-4 w-4" />
                <span>{hasAnyProgress ? 'Continue Learning' : 'Begin Learning'}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="grid gap-4 border-t border-[#A8B3CF]/15 pt-5 sm:grid-cols-2">
          <div className="sb-surface space-y-1.5 p-4">
            <div className="font-mono text-xs font-semibold text-[#22D3EE]">
              LEARNING OBJECTIVES
            </div>
            <p className="m-0 text-sm text-[#F8FAFC]">{level.objective}</p>
            {level.quest && (
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                Quest focus: {level.quest}
              </p>
            )}
          </div>

          <div className="sb-surface space-y-1.5 p-4">
            <div className="font-mono text-xs font-semibold text-[#64F4C3]">
              SKILLS COVERED
            </div>
            <p className="m-0 text-sm text-[#F8FAFC]">
              {level.topics ?? `${level.world} · ${level.title}`}
            </p>
            {level.area && (
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">Region: {level.area}</p>
            )}
          </div>

          <div className="sb-surface space-y-2 p-4">
            <div className="font-mono text-xs font-semibold text-[#FBBF24]">
              PREREQUISITES
            </div>
            {level.requires.length === 0 ? (
              <div className="flex items-center gap-1.5 text-sm text-[#64F4C3]">
                <CheckCircle2 className="h-4 w-4" />
                <span>None — Open from Level 1</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {level.requires.map((reqId) => {
                  const isMissing = missing.includes(reqId);
                  const reqLvl = levelsById[reqId];
                  return (
                    <button
                      key={reqId}
                      type="button"
                      onClick={() => onSelectLevel(reqId)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        isMissing
                          ? 'border-[#FBBF24]/40 bg-[#080D1A] text-[#FBBF24]'
                          : 'border-[#64F4C3]/40 bg-[#080D1A] text-[#64F4C3]'
                      }`}
                    >
                      {isMissing ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      <span className="font-mono font-bold">{reqId}</span>
                      <span>{reqLvl?.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="sb-surface space-y-1.5 p-4">
            <div className="font-mono text-xs font-semibold text-[#C084FC]">
              BOSS ENCOUNTER
            </div>
            <div className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Swords className="h-4 w-4 text-[#C084FC]" />
              <span>{level.boss.name}</span>
            </div>
            <p className="m-0 text-xs text-[#A8B3CF]">{level.boss.task}</p>
          </div>
        </div>

        {/* Completion Requirements Breakdown */}
        <div className="border-t border-[#A8B3CF]/15 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#F8FAFC]">
              <ShieldCheck className="h-4 w-4 text-[#64F4C3]" />
              Verified Completion Requirements ({level.xp} XP)
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#64F4C3]">
                <Award className="h-4 w-4" />
                Verified Complete
              </span>
            )}
          </div>

          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3">
              <div className="text-[#A8B3CF]">1. Knowledge Quest</div>
              <div className={`mt-1 font-semibold ${quizOk ? 'text-[#64F4C3]' : 'text-[#F8FAFC]'}`}>
                {quizOk
                  ? `Passed (${user.scores[level.id]}/5)`
                  : 'Score at least 4 / 5'}
              </div>
            </div>
            <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3">
              <div className="text-[#A8B3CF]">2. Practice Arena</div>
              <div className={`mt-1 font-semibold ${practiceOk ? 'text-[#64F4C3]' : 'text-[#F8FAFC]'}`}>
                {practiceOk
                  ? `Verified (${user.practiceDone[level.id]?.length ?? 0}/3)`
                  : 'Complete at least 2 / 3 exercises'}
              </div>
            </div>
            <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3">
              <div className="text-[#A8B3CF]">3. Boss Rubric</div>
              <div className={`mt-1 font-semibold ${bossOk ? 'text-[#64F4C3]' : 'text-[#F8FAFC]'}`}>
                {bossOk ? 'Cleared' : `Satisfy ${level.boss.name} criteria`}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
