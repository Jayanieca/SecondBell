import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Route } from 'lucide-react';
import { getRoute, levelsById, worlds } from '../../data/loadCurriculum';
import { getWorldSnapshot, WORLD_THEMES } from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { WorldJourneyMap } from '../map/WorldJourneyMap';
import { LevelNode } from '../rpg/LevelNode';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

export function WorldDetailPage({ user }: { user: UserProfile }) {
  const { worldIndex } = useParams();
  const navigate = useNavigate();

  const parsedIndex = Number(worldIndex);
  const world = Number.isInteger(parsedIndex) ? worlds[parsedIndex] : undefined;

  if (!world) {
    return (
      <div className="sb-card p-6">
        <h1 className="text-2xl font-bold text-[#F8FAFC]">World not found</h1>
        <p className="mt-2 text-sm text-[#A8B3CF]">
          Select one of the six learning worlds from the atlas.
        </p>
        <Button variant="primary" className="mt-4" onClick={() => navigate('/worlds')}>
          Return to World Map
        </Button>
      </div>
    );
  }

  const snapshot = getWorldSnapshot(parsedIndex, user);
  const theme = WORLD_THEMES[parsedIndex] ?? WORLD_THEMES[0];
  const routeSequence = getRoute(user.role).sequence;
  const onRouteCount = world.levelIds.filter((id) => routeSequence.includes(id)).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/worlds')}>
          <ArrowLeft className="h-4 w-4" />
          Back to World Map
        </Button>

        <div className="flex items-center gap-3">
          <PlayerAvatar user={user} size="sm" />
          <div className="text-xs">
            <div className="font-semibold text-[#F8FAFC]">{user.name}</div>
            <div className="font-mono text-[#64F4C3]">{user.role}</div>
          </div>
        </div>
      </div>

      {/* World Header Banner */}
      <div
        className="sb-card grid gap-6 overflow-hidden lg:grid-cols-[1.4fr_1fr] lg:items-center"
        style={{ borderColor: `${theme.palette.primary}38` }}
      >
        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span style={{ color: theme.palette.primary }} className="font-semibold uppercase tracking-widest">
              World 0{parsedIndex + 1} · {theme.subtitle}
            </span>
            <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
            <span className="tabular-nums text-[#A8B3CF]">
              {snapshot.totalLevels} levels · {snapshot.totalXp.toLocaleString()} XP
            </span>
          </div>
          <h1 className="text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            {world.name}
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[#A8B3CF]">
            {theme.description}
          </p>

          {snapshot.missingPrerequisites.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#FBBF24]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Study preview active. Unlock verified completion via:</span>
              {snapshot.missingPrerequisites.map((reqId) => (
                <button
                  key={reqId}
                  type="button"
                  onClick={() => navigate(`/quest/${reqId}`)}
                  className="rounded-lg border border-[#FBBF24]/35 bg-[#152038] px-2 py-1 font-mono font-semibold text-[#FBBF24] hover:border-[#FBBF24]"
                >
                  {reqId}: {levelsById[reqId]?.title}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
            <div className="min-w-[220px] flex-1">
              <ProgressIndicator
                value={snapshot.completedLevels}
                max={snapshot.totalLevels}
                label={`World completion (${snapshot.earnedXp.toLocaleString()} / ${snapshot.totalXp.toLocaleString()} XP)`}
              />
            </div>

            {snapshot.recommendedQuestId && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/quest/${snapshot.recommendedQuestId}`)}
              >
                <span>Continue {snapshot.recommendedQuestId}</span>
              </Button>
            )}
          </div>
        </div>

        <div className="relative h-52 w-full overflow-hidden lg:h-full lg:min-h-[240px]">
          <WorldLandscape worldIndex={parsedIndex} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D1526] via-transparent to-transparent" />
        </div>
      </div>

      {/* Themed Connected Quest Node Map */}
      <WorldJourneyMap
        worldIndex={parsedIndex}
        user={user}
        onOpenQuest={(lvlId) => navigate(`/quest/${lvlId}`)}
        onOpenArena={(lvlId) => navigate(`/arena/${lvlId}`)}
        onOpenBoss={(lvlId) => navigate(`/boss/${lvlId}`)}
      />

      {/* Full Accessible Level Breakdown & Career Alignment */}
      <div className="grid gap-6 lg:grid-cols-[1.55fr_0.9fr] lg:items-start">
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-[#F8FAFC]">
            All {world.levelIds.length} Quest Nodes
          </h2>
          {world.levelIds.map((id, idx) => (
            <LevelNode
              key={id}
              levelId={id}
              stepNumber={idx + 1}
              user={user}
              onOpenQuest={(lvlId) => navigate(`/quest/${lvlId}`)}
              onOpenArena={(lvlId) => navigate(`/arena/${lvlId}`)}
              onOpenBoss={(lvlId) => navigate(`/boss/${lvlId}`)}
            />
          ))}
        </div>

        <aside className="space-y-4">
          <div className="sb-card space-y-4 p-5">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Career Alignment
              </span>
              <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">{user.role}</h3>
              <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
                {onRouteCount} levels in {world.name} are required milestones on your active path.
              </p>
            </div>

            <ProgressIndicator
              value={snapshot.passedQuizzes}
              max={world.levelIds.length}
              label="Concept checks passed (4/5+)"
              tone="cyan"
            />

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => navigate('/roadmap')}
            >
              <Route className="h-4 w-4" />
              See Full Career Path
            </Button>
          </div>

          <div className="sb-surface p-4 text-xs text-[#A8B3CF]">
            Study notes and worked examples remain open in preview mode. Defeat all
            exercises (2/3+) and the boss rubric alongside the concept check (4/5+) to
            earn full XP for each level.
          </div>
        </aside>
      </div>
    </div>
  );
}
