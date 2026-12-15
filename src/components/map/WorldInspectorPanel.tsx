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
  onCloseMobile?: () => void;
}

export function WorldInspectorPanel({
  snapshot,
  user,
  onEnterWorld,
  onOpenQuest,
  onCloseMobile,
}: WorldInspectorPanelProps) {
  const theme = WORLD_THEMES[snapshot.worldIndex] ?? WORLD_THEMES[0];
  const recommendedLevel = levelsById[snapshot.recommendedQuestId];

  const statusMeta = {
    completed: {
      label: 'World Completed',
      icon: Award,
      cls: 'text-[#FBBF24]',
    },
    in_progress: {
      label: 'In Progress',
      icon: Sparkles,
      cls: 'text-[#64F4C3]',
    },
    available: {
      label: 'Available Now',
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
      className="sb-card flex h-full flex-col overflow-hidden"
    >
      {/* World Illustration Banner */}
      <div className="relative h-40 w-full shrink-0 overflow-hidden">
        <WorldLandscape worldIndex={snapshot.worldIndex} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10182B] via-[#10182B]/30 to-transparent" />
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close world details"
            className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#080D1A]/80 text-[#F8FAFC] lg:hidden"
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
            <h2 className="mt-0.5 text-xl font-bold text-[#F8FAFC]">{theme.name}</h2>
          </div>
          {snapshot.isOnCareerRoute && (
            <span className="font-mono text-[11px] font-semibold text-[#64F4C3]">
              {snapshot.onRouteCount} route quests
            </span>
          )}
        </div>
      </div>

      {/* Body Content */}
      <div className="flex flex-1 flex-col justify-between space-y-5 p-5">
        <div className="space-y-4">
          <p className="m-0 text-sm leading-relaxed text-[#A8B3CF]">{theme.description}</p>

          {/* Metrics Strip (Unboxed clean typography) */}
          <div className="grid grid-cols-3 gap-3 border-y border-[#A8B3CF]/15 py-3 text-xs">
            <div>
              <div className="text-[#A8B3CF]">Levels</div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#F8FAFC]">
                {snapshot.totalLevels}
              </div>
            </div>
            <div>
              <div className="text-[#A8B3CF]">Completed</div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#64F4C3]">
                {snapshot.completedLevels} / {snapshot.totalLevels}
              </div>
            </div>
            <div>
              <div className="text-[#A8B3CF]">Available XP</div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#FBBF24]">
                {snapshot.totalXp.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Current Progress */}
          <ProgressIndicator
            value={snapshot.completedLevels}
            max={snapshot.totalLevels}
            label={`Current progress (${snapshot.earnedXp.toLocaleString()} / ${snapshot.totalXp.toLocaleString()} XP earned)`}
            tone={snapshot.state === 'completed' ? 'gold' : 'mint'}
          />

          {/* Skills Taught */}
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
                  <span>Missing prerequisites for verified progression</span>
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
                  Complete the foundational quests below to unlock verified progression, or
                  enter now in Study Preview mode.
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
                {snapshot.eligibleLevelIds.length} of {snapshot.totalLevels} quests in{' '}
                {theme.name} are ready for verified completion on your{' '}
                <strong className="text-[#F8FAFC]">{user.role}</strong> path.
              </p>
            )}
          </div>

          {/* Recommended Next Quest */}
          {recommendedLevel && (
            <div className="sb-surface p-3.5">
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

        {/* Enter World Action */}
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => onEnterWorld(snapshot.worldIndex)}
        >
          <span>
            {snapshot.state === 'locked' ? 'Preview World Map' : 'Enter World'}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </aside>
  );
}
