import { ArrowRight, Compass, Lock } from 'lucide-react';
import {
  getMissingPrerequisites,
  getRoute,
  isLevelCompleted,
  levelsById,
  worlds,
} from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface WorldCardProps {
  worldIndex: number;
  user: UserProfile;
  onSelect: (worldIndex: number) => void;
  tallArt?: boolean;
}

export function WorldCard({
  worldIndex,
  user,
  onSelect,
  tallArt = false,
}: WorldCardProps) {
  const world = worlds[worldIndex];
  const ids = world.levelIds;
  const passedCount = ids.filter((id) => (user.scores[id] ?? 0) >= 4).length;
  const clearedCount = ids.filter((id) => isLevelCompleted(id, user)).length;
  const worldXp = ids.reduce((sum, id) => sum + (levelsById[id]?.xp ?? 0), 0);
  const ready = ids.some((id) => getMissingPrerequisites(id, user).length === 0);
  const routeSequence = getRoute(user.role).sequence;
  const onRouteCount = ids.filter((id) => routeSequence.includes(id)).length;

  return (
    <button
      type="button"
      onClick={() => onSelect(worldIndex)}
      className="group sb-card flex flex-col overflow-hidden text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22D3EE]/45 hover:bg-[#141F38]"
    >
      <div className={`relative w-full overflow-hidden ${tallArt ? 'h-48' : 'h-40'}`}>
        <WorldLandscape worldIndex={worldIndex} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10182B] via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded-lg border border-[#F8FAFC]/15 bg-[#080D1A]/80 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64F4C3] backdrop-blur-sm">
            World 0{worldIndex + 1}
          </span>
          {onRouteCount > 0 && (
            <span className="rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F8FAFC] backdrop-blur-sm">
              {onRouteCount} on route
            </span>
          )}
        </div>
        <span className="absolute top-3 right-3 rounded-lg bg-[#080D1A]/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FBBF24] backdrop-blur-sm">
          {worldXp.toLocaleString()} XP
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="text-lg font-bold text-[#F8FAFC] group-hover:text-[#64F4C3] transition-colors">
            {world.name}
          </h3>
          <p className="mt-1 mb-4 text-xs text-[#A8B3CF]">
            {ids.length} levels · Starts with {levelsById[ids[0]]?.title}
          </p>
        </div>

        <div className="space-y-3">
          <ProgressIndicator
            value={passedCount}
            max={ids.length}
            label="Quizzes passed"
            tone={clearedCount === ids.length ? 'gold' : 'mint'}
          />

          <div className="flex items-center justify-between border-t border-[#A8B3CF]/10 pt-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-[#A8B3CF]">
              {ready ? (
                <>
                  <Compass className="h-3.5 w-3.5 text-[#64F4C3]" />
                  <span>Ready to explore</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#FBBF24]" />
                  <span>Study preview open</span>
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#22D3EE] group-hover:translate-x-0.5 transition-transform">
              Enter <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
