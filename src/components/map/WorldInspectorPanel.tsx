import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import {
  WORLD_THEMES,
  type WorldProgressSnapshot,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface WorldInspectorPanelProps {
  snapshot: WorldProgressSnapshot;
  user: UserProfile;
  onEnterWorld: (worldIndex: number) => void;
  onOpenQuest: (levelId: string) => void;
  onClose?: () => void;
}

export function WorldInspectorPanel({
  snapshot,
  user,
  onEnterWorld,
  onOpenQuest,
  onClose,
}: WorldInspectorPanelProps) {
  const theme = WORLD_THEMES[snapshot.worldIndex] ?? WORLD_THEMES[0];
  const recommendedLevel = levelsById[snapshot.recommendedQuestId];

  const statusMeta = {
    completed: {
      label: 'World Mastered',
      icon: Award,
      cls: 'text-[#FBBF24]',
    },
    in_progress: {
      label: 'In Progress',
      icon: Sparkles,
      cls: 'text-[#64F4C3]',
    },
    available: {
      label: snapshot.isOptionalForCareer ? 'Optional Track · Open' : 'Available Now',
      icon: Compass,
      cls: 'text-[#7DD3FC]',
    },
    locked: {
      label: 'Locked · Preview Open',
      icon: Lock,
      cls: 'text-[#FBBF24]',
    },
  }[snapshot.state];

  const StatusIcon = statusMeta.icon;

  return (
    <aside
      aria-label={`${theme.name} details`}
      className="sb-card flex max-h-[42dvh] flex-col overflow-hidden border border-[#A8B3CF]/25 bg-[#080D1A]/95 backdrop-blur-xl sm:max-h-[48dvh] lg:max-h-[calc(100vh-11.5rem)]"
    >
      {/* World Illustration Banner */}
      <div className="relative h-28 w-full shrink-0 overflow-hidden sm:h-36">
        <WorldLandscape worldIndex={snapshot.worldIndex} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D1A] via-[#080D1A]/35 to-transparent" />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close world inspector"
            className="absolute top-2.5 right-2.5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#A8B3CF]/25 bg-[#080D1A]/85 text-[#F8FAFC] hover:border-[#64F4C3] sm:top-3 sm:right-3 sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-2">
          <div>
            <div className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${statusMeta.cls}`}>
              <StatusIcon className="h-3.5 w-3.5" />
              <span>{statusMeta.label}</span>
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-[#F8FAFC] sm:text-xl">{theme.name}</h2>
          </div>
          {snapshot.isOnCareerRoute ? (
            <span className="font-mono text-[11px] font-semibold text-[#64F4C3]">
              {snapshot.onRouteCount} route quests
            </span>
          ) : snapshot.isOptionalForCareer ? (
            <span className="font-mono text-[11px] text-[#A8B3CF]">Optional XP</span>
          ) : null}
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex flex-1 flex-col justify-between space-y-4 overflow-y-auto p-4 sm:p-5">
        <div className="space-y-4">
          <p className="m-0 text-xs leading-relaxed text-[#A8B3CF] sm:text-sm">
            {theme.description}
          </p>

          {/* Metrics Strip */}
          <div className="grid grid-cols-3 gap-3 border-y border-[#A8B3CF]/15 py-2.5 text-xs">
            <div>
              <div className="text-[#A8B3CF]">Levels</div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#F8FAFC] sm:text-base">
                {snapshot.totalLevels}
              </div>
            </div>
            <div>
              <div className="text-[#A8B3CF]">Completed</div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#64F4C3] sm:text-base">
                {snapshot.completedLevels} / {snapshot.totalLevels}
              </div>
            </div>
            <div>
              <div className="text-[#A8B3CF]">Available XP</div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#FBBF24] sm:text-base">
                {snapshot.totalXp.toLocaleString()}
              </div>
            </div>
          </div>

          <ProgressIndicator
            value={snapshot.completedLevels}
            max={snapshot.totalLevels}
            label={`Progress (${snapshot.earnedXp.toLocaleString()} / ${snapshot.totalXp.toLocaleString()} XP)`}
            tone={snapshot.state === 'completed' ? 'gold' : 'mint'}
          />

          <div>
            <div className="text-xs font-semibold text-[#F8FAFC]">Skills taught</div>
            <p className="mt-1 mb-0 text-xs leading-relaxed text-[#A8B3CF]">
              {snapshot.skillsTaught.join(' · ')}
            </p>
          </div>

          {/* Prerequisite Requirements */}
          <div className="border-t border-[#A8B3CF]/15 pt-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
              {snapshot.missingPrerequisites.length > 0 ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#FBBF24]" />
                  <span>Missing prerequisites for verified completion</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#64F4C3]" />
                  <span>Prerequisites satisfied</span>
                </>
              )}
            </div>

            {snapshot.missingPrerequisites.length > 0 ? (
              <div className="mt-2 space-y-2">
                <p className="m-0 text-xs text-[#A8B3CF]">
                  Complete the foundational quest below to unlock verified progression, or enter
                  now in Study Preview mode.
                </p>
                <div className="flex flex-wrap gap-2">
                  {snapshot.missingPrerequisites.map((reqId) => {
                    const reqLvl = levelsById[reqId];
                    return (
                      <button
                        key={reqId}
                        type="button"
                        onClick={() => onOpenQuest(reqId)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#FBBF24]/35 bg-[#17223B] px-2.5 py-1.5 text-xs font-medium text-[#FBBF24] hover:border-[#FBBF24]"
                      >
                        <span className="font-mono font-bold">{reqId}</span>
                        <span>{reqLvl?.title}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                {snapshot.eligibleLevelIds.length} of {snapshot.totalLevels} quests ready on your{' '}
                <strong className="text-[#F8FAFC]">{user.role}</strong> path.
              </p>
            )}
          </div>

          {recommendedLevel && (
            <div className="sb-surface p-3">
              <div className="text-[11px] font-medium text-[#22D3EE]">
                Recommended next quest
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#F8FAFC]">
                    {recommendedLevel.id}: {recommendedLevel.title}
                  </div>
                  <div className="text-xs text-[#A8B3CF]">
                    {recommendedLevel.difficulty} · {recommendedLevel.xp} XP · Boss:{' '}
                    {recommendedLevel.boss.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuest(recommendedLevel.id)}
                  className="shrink-0 rounded-lg border border-[#22D3EE]/35 px-2.5 py-1.5 text-xs font-semibold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#080D1A]"
                >
                  Open
                </button>
              </div>
            </div>
          )}
        </div>

        <Button
          variant="primary"
          size="md"
          className="w-full shrink-0"
          onClick={() => onEnterWorld(snapshot.worldIndex)}
        >
          <span>{snapshot.state === 'locked' ? 'Preview World Map' : 'Enter World'}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </aside>
  );
}
