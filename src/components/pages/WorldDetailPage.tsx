import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutGrid,
  Lock,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Play,
  Route,
  X,
} from 'lucide-react';
import {
  getRoute,
  isLevelCompleted,
  levelsById,
  worlds,
} from '../../data/loadCurriculum';
import {
  getContextualNovaMessage,
  getWorldSnapshot,
  WORLD_THEMES,
} from '../../data/worldMetadata';
import type { LevelTabId, MapLocationState, UserProfile } from '../../types/curriculum';
import { resolveQuestEntryTab } from '../../utils/journeyEngine';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import {
  WorldJourneyMap,
  type WorldJourneyMapHandle,
} from '../map/WorldJourneyMap';
import { WorldTransitionOverlay } from '../map/WorldTransitionOverlay';
import { LevelNode } from '../rpg/LevelNode';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface WorldDetailPageProps {
  user: UserProfile;
  onUpdateMapState?: (patch: Partial<MapLocationState>) => void;
  onSetLastSection?: (levelId: string, tab: LevelTabId) => void;
}

export function WorldDetailPage({
  user,
  onUpdateMapState,
  onSetLastSection,
}: WorldDetailPageProps) {
  const { worldIndex } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const parsedIndex = Number(worldIndex);
  const world = Number.isInteger(parsedIndex) ? worlds[parsedIndex] : undefined;
  const mapRef = useRef<WorldJourneyMapHandle | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);

  const cameFromAtlas = Boolean(
    (location.state as { fromWorldAtlas?: boolean } | null)?.fromWorldAtlas
  );

  const [transitionIndex, setTransitionIndex] = useState<number | null>(
    cameFromAtlas && world ? parsedIndex : null
  );
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedLevelId, setSelectedLevelId] = useState<string | undefined>(undefined);
  const [novaOpen, setNovaOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Preload quest view component smoothly while inspecting region
  useEffect(() => {
    void import('./LearningQuestPage');
  }, []);

  useEffect(() => {
    if (world) {
      onUpdateMapState?.({ currentWorldIndex: parsedIndex });
    }
  }, [parsedIndex, world, onUpdateMapState]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const openQuestPreservingStage = useCallback(
    (lvlId: string) => {
      onUpdateMapState?.({
        currentWorldIndex: parsedIndex,
        lastValidLocation: lvlId,
      });

      const resolved = resolveQuestEntryTab(lvlId, user);
      if (onSetLastSection && !user.lastSection[lvlId]) {
        onSetLastSection(lvlId, resolved.entryTab);
      }

      navigate(`/quest/${lvlId}`);
    },
    [navigate, onSetLastSection, onUpdateMapState, parsedIndex, user]
  );

  const novaMessage = useMemo(
    () =>
      getContextualNovaMessage(
        user,
        Number.isInteger(parsedIndex) ? parsedIndex : 0,
        selectedLevelId
      ),
    [user, parsedIndex, selectedLevelId]
  );

  if (!world) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="sb-card p-6">
          <h1 className="text-2xl font-bold text-[#F8FAFC]">World not found</h1>
          <p className="mt-2 text-sm text-[#A8B3CF]">
            Select one of the six learning worlds from the atlas.
          </p>
          <Button variant="primary" className="mt-4" onClick={() => navigate('/worlds')}>
            Return to World Map
          </Button>
        </div>
      </div>
    );
  }

  const snapshot = getWorldSnapshot(parsedIndex, user);
  const theme = WORLD_THEMES[parsedIndex] ?? WORLD_THEMES[0];
  const routeSequence = getRoute(user.role).sequence;
  const onRouteCount = world.levelIds.filter((id) => routeSequence.includes(id)).length;

  const handleToggleFullscreen = () => {
    const el = shellRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
    } else {
      void el.requestFullscreen?.();
    }
  };

  return (
    <div ref={shellRef} className="min-h-[calc(100dvh-4rem)] bg-[#060A14]">
      <WorldTransitionOverlay
        worldIndex={transitionIndex}
        reducedMotion={user.preferences.reducedMotion}
        instantTravel={user.preferences.instantTravel}
        onComplete={() => setTransitionIndex(null)}
      />

      <div className="mx-auto max-w-[1440px] space-y-5 px-3 py-4 pb-24 sm:px-6 lg:pb-10">
        {/* Compact Minimal Regional HUD Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A8B3CF]/18 bg-[#080D1A]/90 px-3.5 py-3 backdrop-blur-md sm:px-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="whitespace-nowrap shrink-0"
              onClick={() => navigate('/worlds')}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>World Atlas</span>
            </Button>

            <div className="hidden h-5 w-px bg-[#A8B3CF]/20 sm:block" aria-hidden="true" />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] sm:gap-2">
                <span style={{ color: theme.palette.primary }} className="font-semibold uppercase">
                  World 0{parsedIndex + 1} · {theme.subtitle}
                </span>
                <span className="text-[#64748B]" aria-hidden="true">·</span>
                <span className="tabular-nums text-[#A8B3CF]">
                  {snapshot.completedLevels}/{snapshot.totalLevels} levels ·{' '}
                  {snapshot.earnedXp.toLocaleString()} / {snapshot.totalXp.toLocaleString()} XP
                </span>
              </div>
              <h1 className="mt-0.5 text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                {world.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1 rounded-xl border border-[#A8B3CF]/20 bg-[#0B1222] p-1"
              role="group"
              aria-label="Regional view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap sm:min-h-[32px] ${
                  viewMode === 'map'
                    ? 'bg-[#64F4C3] text-[#060A14]'
                    : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Regional Map</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap sm:min-h-[32px] ${
                  viewMode === 'list'
                    ? 'bg-[#64F4C3] text-[#060A14]'
                    : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Quest List</span>
              </button>
            </div>

            {snapshot.recommendedQuestId && (
              <Button
                variant="secondary"
                size="sm"
                className="whitespace-nowrap shrink-0"
                onClick={() => {
                  if (viewMode === 'map' && mapRef.current) {
                    mapRef.current.travelToLevel(snapshot.recommendedQuestId, true);
                  } else {
                    openQuestPreservingStage(snapshot.recommendedQuestId);
                  }
                }}
              >
                <Play className="h-3.5 w-3.5 text-[#64F4C3]" />
                <span>In World: {snapshot.recommendedQuestId}</span>
              </Button>
            )}

            <ContinueAdventureButton size="sm" compact />

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen regional view'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#A8B3CF]/20 text-[#F8FAFC] hover:border-[#22D3EE] sm:h-9 sm:w-9"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>

            <div className="hidden items-center gap-2 pl-1 md:flex">
              <PlayerAvatar user={user} size="sm" />
            </div>
          </div>
        </div>

        {/* Locked World Study Preview Banner */}
        {snapshot.missingPrerequisites.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#FBBF24]/30 bg-[#17223B]/70 px-4 py-2.5 text-xs text-[#FBBF24]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>Study preview active. Unlock verified progression via:</span>
            {snapshot.missingPrerequisites.map((reqId) => (
              <button
                key={reqId}
                type="button"
                onClick={() => openQuestPreservingStage(reqId)}
                className="min-h-[36px] rounded-lg border border-[#FBBF24]/35 bg-[#080D1A] px-2.5 py-1 font-mono font-semibold text-[#FBBF24] hover:border-[#FBBF24]"
              >
                {reqId}: {levelsById[reqId]?.title}
              </button>
            ))}
          </div>
        )}

        {/* Regional Interactive Map View */}
        {viewMode === 'map' && (
          <>
            <WorldJourneyMap
              ref={mapRef}
              worldIndex={parsedIndex}
              user={user}
              selectedLevelId={selectedLevelId}
              onSelectLevel={setSelectedLevelId}
              onArriveLevel={(lvlId) =>
                onUpdateMapState?.({
                  currentWorldIndex: parsedIndex,
                  lastValidLocation: lvlId,
                })
              }
              onOpenQuest={openQuestPreservingStage}
              onOpenArena={(lvlId) => {
                onUpdateMapState?.({ currentWorldIndex: parsedIndex, lastValidLocation: lvlId });
                navigate(`/arena/${lvlId}`);
              }}
              onOpenBoss={(lvlId) => {
                onUpdateMapState?.({ currentWorldIndex: parsedIndex, lastValidLocation: lvlId });
                navigate(`/boss/${lvlId}`);
              }}
              immersiveHeightClass="h-[340px] sm:h-[520px] lg:h-[630px]"
            />

            {/* Contextual Minimisable NOVA Map Guide */}
            {novaOpen && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#A8B3CF]/18 bg-[#080D1A]/88 px-4 py-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <NovaAvatar size="sm" />
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64F4C3]">
                      {novaMessage.headline}
                    </span>
                    <p className="m-0 text-xs text-[#CBD5E1]">{novaMessage.body}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('/mentor')}
                    className="rounded-lg border border-[#22D3EE]/35 px-2.5 py-1 font-mono text-[11px] text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#080D1A]"
                  >
                    Ask NOVA
                  </button>
                  <button
                    type="button"
                    onClick={() => setNovaOpen(false)}
                    aria-label="Hide NOVA note"
                    className="text-[#A8B3CF] hover:text-[#F8FAFC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Accessible Full Level Directory & Career Alignment */}
        <div className="grid gap-6 pt-2 lg:grid-cols-[1.55fr_0.9fr] lg:items-start">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-[#F8FAFC]">
              All {world.levelIds.length} Quest Landmarks in {world.name}
            </h2>
            {world.levelIds.map((id, idx) => (
              <LevelNode
                key={id}
                levelId={id}
                stepNumber={idx + 1}
                user={user}
                onOpenQuest={openQuestPreservingStage}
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
                  {onRouteCount > 0
                    ? `${onRouteCount} levels in ${world.name} are required milestones on your active path.`
                    : `${world.name} is an optional enrichment realm for your ${user.role} path.`}
                </p>
              </div>

              <ProgressIndicator
                value={snapshot.completedLevels}
                max={snapshot.totalLevels}
                label={`World completion (${snapshot.earnedXp.toLocaleString()} / ${snapshot.totalXp.toLocaleString()} XP)`}
              />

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
              {world.levelIds.filter((id) => isLevelCompleted(id, user)).length ===
              world.levelIds.length
                ? 'Every landmark in this world is mastered and verified!'
                : 'Study notes remain open in preview mode. Defeat practical exercises (2/3+) and the boss challenge alongside the concept check (4/5+) to earn full XP.'}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
