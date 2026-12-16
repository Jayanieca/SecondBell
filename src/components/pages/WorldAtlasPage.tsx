import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Crosshair,
  LayoutGrid,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  PanelRightOpen,
  Play,
  Plus,
  RotateCcw,
  Route,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { getNextEligibleQuest, worlds } from '../../data/loadCurriculum';
import {
  getActivePlayerWorldIndex,
  getContextualNovaMessage,
  getRecommendedWorldIndex,
  getWorldSnapshot,
  UNIVERSE_HEIGHT,
  UNIVERSE_WIDTH,
  WORLD_CONNECTIONS,
  WORLD_THEMES,
} from '../../data/worldMetadata';
import type { MapLocationState, UserProfile } from '../../types/curriculum';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import {
  InteractiveUniverseMap,
  type InteractiveUniverseMapHandle,
  type UniverseCameraState,
} from '../map/InteractiveUniverseMap';
import { WorldInspectorPanel } from '../map/WorldInspectorPanel';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { WorldCard } from '../rpg/WorldCard';
import { XpBar } from '../rpg/XpBar';
import { Button } from '../ui/Button';

interface WorldAtlasPageProps {
  user: UserProfile;
  onUpdateMapState?: (patch: Partial<MapLocationState>) => void;
  onUpdateUser?: (updater: (prev: UserProfile) => UserProfile) => void;
}

export function WorldAtlasPage({
  user,
  onUpdateMapState,
  onUpdateUser,
}: WorldAtlasPageProps) {
  const navigate = useNavigate();
  const mapRef = useRef<InteractiveUniverseMapHandle | null>(null);
  const fullscreenShellRef = useRef<HTMLDivElement | null>(null);

  const snapshots = useMemo(
    () => worlds.map((_, idx) => getWorldSnapshot(idx, user)),
    [user]
  );
  const activePlayerWorldIndex = useMemo(() => getActivePlayerWorldIndex(user), [user]);
  const recommendedWorldIndex = useMemo(() => getRecommendedWorldIndex(user), [user]);
  const nextEligibleQuestId = useMemo(() => getNextEligibleQuest(user), [user]);

  const [selectedWorldIndex, setSelectedWorldIndex] = useState<number>(activePlayerWorldIndex);
  const [viewMode, setViewMode] = useState<'map' | 'list'>(
    user.mapState?.preferredView === 'list' ? 'list' : 'map'
  );
  const [highlightRouteOnly, setHighlightRouteOnly] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [minimapOpen, setMinimapOpen] = useState(true);
  const [novaOpen, setNovaOpen] = useState(!user.mapState?.novaCompanionMinimised);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [isTravelling, setIsTravelling] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cameraZoom, setCameraZoom] = useState(user.mapState?.cameraZoom ?? 0.72);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const selectedSnapshot = snapshots[selectedWorldIndex] ?? snapshots[0];
  const selectedTheme = WORLD_THEMES[selectedWorldIndex] ?? WORLD_THEMES[0];
  const currentTheme = WORLD_THEMES[activePlayerWorldIndex] ?? WORLD_THEMES[0];
  const recommendedTheme = WORLD_THEMES[recommendedWorldIndex] ?? WORLD_THEMES[0];
  const novaMessage = useMemo(
    () => getContextualNovaMessage(user, selectedWorldIndex),
    [user, selectedWorldIndex]
  );

  const handleToggleViewMode = (mode: 'map' | 'list') => {
    setViewMode(mode);
    onUpdateMapState?.({ preferredView: mode });
  };

  const handleArriveWorld = useCallback(
    (worldIndex: number) => {
      const targetSnap = snapshots[worldIndex];
      const firstEligible =
        targetSnap?.recommendedQuestId ?? worlds[worldIndex]?.levelIds[0] ?? 'P1';
      onUpdateMapState?.({
        currentWorldIndex: worldIndex,
        currentLevelId: firstEligible,
        lastValidLocation: firstEligible,
      });
    },
    [onUpdateMapState, snapshots]
  );

  const handleEnterWorld = useCallback(
    (worldIndex: number) => {
      onUpdateMapState?.({ currentWorldIndex: worldIndex });
      navigate(`/worlds/${worldIndex}`, { state: { fromWorldAtlas: true } });
    },
    [navigate, onUpdateMapState]
  );

  const handleCameraChange = useCallback(
    (cam: UniverseCameraState) => {
      setCameraZoom(cam.zoom);
      onUpdateMapState?.({
        cameraX: cam.x,
        cameraY: cam.y,
        cameraZoom: cam.zoom,
      });
    },
    [onUpdateMapState]
  );

  const handleContinueAdventure = () => {
    mapRef.current?.travelToWorld(recommendedWorldIndex, true);
  };

  const handleToggleFullscreen = () => {
    const el = fullscreenShellRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
    } else {
      void el.requestFullscreen?.();
    }
  };

  const togglePreference = (
    key: 'reducedMotion' | 'instantTravel' | 'lowPerformanceMode',
    value: boolean
  ) => {
    onUpdateUser?.((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value,
      },
    }));
  };

  if (viewMode === 'list') {
    return (
      <div className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 pb-20 sm:px-6 lg:pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
              World Directory · List View
            </span>
            <h1 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              Explore the Six Skill Worlds
            </h1>
            <p className="mt-1.5 mb-0 max-w-2xl text-sm text-[#A8B3CF]">
              Accessible keyboard-friendly summary of all six worlds, prerequisite unlocks, XP
              totals, and recommended quests for <strong className="text-[#F8FAFC]">{user.role}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="whitespace-nowrap shrink-0"
              onClick={() => handleToggleViewMode('map')}
            >
              <MapIcon className="h-4 w-4" />
              <span>Interactive Map</span>
            </Button>
            <ContinueAdventureButton size="sm" compact />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {worlds.map((world, idx) => (
            <WorldCard
              key={world.name}
              worldIndex={idx}
              user={user}
              tallArt
              onSelect={(wIdx) => handleEnterWorld(wIdx)}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={fullscreenShellRef}
      className="relative h-[calc(100dvh-4rem)] min-h-[560px] w-full overflow-hidden bg-[#050814]"
    >
      {/* Fullscreen Continuous 6-World Universe Canvas */}
      <InteractiveUniverseMap
        ref={mapRef}
        user={user}
        snapshots={snapshots}
        selectedWorldIndex={selectedWorldIndex}
        activePlayerWorldIndex={activePlayerWorldIndex}
        recommendedWorldIndex={recommendedWorldIndex}
        highlightRouteOnly={highlightRouteOnly}
        onSelectWorld={(idx) => {
          setSelectedWorldIndex(idx);
          setInspectorOpen(true);
        }}
        onEnterWorld={handleEnterWorld}
        onArriveWorld={handleArriveWorld}
        onTravelStateChange={setIsTravelling}
        onCameraChange={handleCameraChange}
      />

      {/* TOP BAR: Location, Active World, Career Filter + Mobile List View Toggle */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-30 flex items-start justify-between gap-2 sm:right-auto">
        <div className="pointer-events-auto flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#A8B3CF]/20 bg-[#070C18]/90 px-2.5 py-2 backdrop-blur-md sm:flex-initial sm:px-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            aria-label="Back to Dashboard"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#A8B3CF]/20 px-2.5 text-xs font-medium whitespace-nowrap text-[#F8FAFC] hover:border-[#64F4C3] sm:h-8"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <div className="min-w-0 flex-1">
            <div className="truncate font-mono text-[10px] uppercase tracking-wider text-[#64F4C3]">
              In {currentTheme.name}
            </div>
            <div className="truncate text-xs font-semibold text-[#F8FAFC]">
              {selectedTheme.name}
              <span className="hidden sm:inline"> · {user.role}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHighlightRouteOnly((v) => !v)}
            aria-label="Filter career route"
            aria-pressed={highlightRouteOnly}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:h-8 ${
              highlightRouteOnly
                ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                : 'border-[#A8B3CF]/20 text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Career Route</span>
          </button>

          {!isTravelling && (
            <button
              type="button"
              onClick={() => handleToggleViewMode('list')}
              aria-label="Switch to world list view"
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#A8B3CF]/25 bg-[#0D162B] px-2.5 text-xs font-semibold whitespace-nowrap text-[#F8FAFC] hover:border-[#64F4C3] sm:hidden"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>List</span>
            </button>
          )}
        </div>
      </div>

      {/* TOP RIGHT: Compact Explorer Status + Quick Map Settings */}
      <div className="pointer-events-none absolute top-3 right-3 z-30 hidden items-start gap-2 sm:flex">
        <div className="pointer-events-auto relative flex items-center gap-3 rounded-xl border border-[#A8B3CF]/20 bg-[#070C18]/88 px-3 py-2 backdrop-blur-md">
          <PlayerAvatar user={user} size="sm" />
          <div className="w-[175px]">
            <XpBar user={user} compact />
          </div>
          <button
            type="button"
            onClick={() => setQuickSettingsOpen((v) => !v)}
            aria-label="Map settings"
            aria-expanded={quickSettingsOpen}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              quickSettingsOpen
                ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                : 'border-[#A8B3CF]/20 text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          {quickSettingsOpen && (
            <div className="absolute top-full right-0 mt-2 w-64 space-y-2.5 rounded-xl border border-[#A8B3CF]/25 bg-[#070C18]/96 p-3.5 text-xs shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#F8FAFC]">Map Preferences</span>
                <button
                  type="button"
                  onClick={() => setQuickSettingsOpen(false)}
                  aria-label="Close map preferences"
                  className="text-[#A8B3CF] hover:text-[#F8FAFC]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-[#A8B3CF]">
                <span>Instant Travel</span>
                <input
                  type="checkbox"
                  checked={Boolean(user.preferences.instantTravel)}
                  onChange={(e) => togglePreference('instantTravel', e.target.checked)}
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-[#A8B3CF]">
                <span>Lightweight Map Mode</span>
                <input
                  type="checkbox"
                  checked={Boolean(user.preferences.lowPerformanceMode)}
                  onChange={(e) => togglePreference('lowPerformanceMode', e.target.checked)}
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-[#A8B3CF]">
                <span>Reduced Motion</span>
                <input
                  type="checkbox"
                  checked={Boolean(user.preferences.reducedMotion)}
                  onChange={(e) => togglePreference('reducedMotion', e.target.checked)}
                />
              </label>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="w-full rounded-lg border border-[#A8B3CF]/20 py-1.5 font-mono text-[11px] text-[#22D3EE] hover:border-[#22D3EE]"
              >
                Open Full Settings
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDEBAR (Desktop) / BOTTOM SHEET (Mobile) — Auto-hidden during active travel */}
      {!isTravelling && inspectorOpen && selectedSnapshot && (
        <div className="pointer-events-auto absolute right-3 bottom-[calc(8.5rem+env(safe-area-inset-bottom))] left-3 z-[25] lg:top-20 lg:bottom-auto lg:left-auto lg:w-[356px]">
          <WorldInspectorPanel
            snapshot={selectedSnapshot}
            user={user}
            onEnterWorld={handleEnterWorld}
            onOpenQuest={(lvlId) => navigate(`/quest/${lvlId}`)}
            onClose={() => setInspectorOpen(false)}
          />
        </div>
      )}

      {/* BOTTOM LEFT: Collapsible Minimap + Contextual NOVA Map Companion (Hidden during travel) */}
      {!isTravelling && (
        <div className="pointer-events-none absolute bottom-16 left-3 z-20 hidden max-w-[310px] flex-col gap-2 md:flex lg:bottom-3">
          {novaOpen && (
            <div className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-[#A8B3CF]/22 bg-[#070C18]/92 p-3 text-xs backdrop-blur-md">
              <NovaAvatar size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64F4C3]">
                    {novaMessage.headline}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNovaOpen(false);
                      onUpdateMapState?.({ novaCompanionMinimised: true });
                    }}
                    aria-label="Minimise NOVA guidance"
                    className="text-[#A8B3CF] hover:text-[#F8FAFC]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1 mb-1.5 text-[11.5px] leading-snug text-[#CBD5E1]">
                  {novaMessage.body}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/mentor')}
                    className="font-mono text-[11px] font-semibold text-[#22D3EE] hover:underline"
                  >
                    Ask NOVA
                  </button>
                  <span className="text-[#64748B]" aria-hidden="true">·</span>
                  <span className="truncate font-mono text-[10px] text-[#FBBF24]">
                    Goal: {nextEligibleQuestId}
                  </span>
                </div>
              </div>
            </div>
          )}

          {minimapOpen && (
            <div className="pointer-events-auto rounded-xl border border-[#A8B3CF]/22 bg-[#070C18]/90 p-2 backdrop-blur-md">
              <div className="mb-1 flex items-center justify-between text-[10px] font-mono text-[#A8B3CF]">
                <span>ATLAS MINIMAP</span>
                <button
                  type="button"
                  onClick={() => setMinimapOpen(false)}
                  className="text-[#A8B3CF] hover:text-[#F8FAFC]"
                >
                  Hide
                </button>
              </div>
              <svg
                viewBox={`0 0 ${UNIVERSE_WIDTH} ${UNIVERSE_HEIGHT}`}
                className="h-[88px] w-[150px] rounded-lg bg-[#0D1528]"
              >
                {WORLD_CONNECTIONS.map((conn) => {
                  const a = WORLD_THEMES[conn.from]?.coords;
                  const b = WORLD_THEMES[conn.to]?.coords;
                  if (!a || !b) return null;
                  return (
                    <line
                      key={`mm-${conn.from}-${conn.to}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="#334155"
                      strokeWidth="12"
                    />
                  );
                })}
                {WORLD_THEMES.map((theme, idx) => {
                  const snap = snapshots[idx];
                  const active = selectedWorldIndex === idx;
                  const isRec = recommendedWorldIndex === idx;
                  return (
                    <g
                      key={`mm-node-${idx}`}
                      onClick={() => mapRef.current?.travelToWorld(idx, false)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={theme.coords.x}
                        cy={theme.coords.y}
                        r={active ? 68 : 48}
                        fill={snap?.state === 'locked' ? '#64748B' : theme.palette.primary}
                        stroke={isRec ? '#FBBF24' : '#F8FAFC'}
                        strokeWidth={active || isRec ? 22 : 10}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>
      )}

      {/* MOBILE QUICK ZOOM + CENTRE PILL (when inspector closed on < sm) */}
      {!isTravelling && !inspectorOpen && (
        <div className="pointer-events-none absolute right-3 bottom-[calc(8.75rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-1 sm:hidden">
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[#A8B3CF]/25 bg-[#070C18]/92 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.centreOnPlayer()}
              aria-label="Centre on explorer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#64F4C3] hover:bg-[#17223B]"
            >
              <Crosshair className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.fitCamera()}
              aria-label="Reset camera"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#22D3EE] hover:bg-[#17223B]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM CENTRE: Primary Adventure CTA (or Skip Travel during animation) */}
      <div className="pointer-events-none absolute right-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-3 z-30 flex items-center justify-center lg:bottom-3">
        {isTravelling ? (
          <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#FBBF24]/40 bg-[#070C18]/92 px-4 py-2 backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-[#FBBF24]" />
            <span className="font-mono text-xs font-semibold text-[#F8FAFC]">
              Travelling to {selectedTheme.name}…
            </span>
            <button
              type="button"
              onClick={() => mapRef.current?.skipTravel()}
              className="min-h-[36px] rounded-lg border border-[#FBBF24]/45 bg-[#17223B] px-2.5 py-1 font-mono text-xs font-semibold text-[#FBBF24] hover:border-[#FBBF24]"
            >
              Skip Travel
            </button>
          </div>
        ) : (
          <div className="pointer-events-auto flex max-w-full flex-nowrap items-center justify-start gap-1.5 overflow-x-auto rounded-xl border border-[#A8B3CF]/22 bg-[#070C18]/92 p-1.5 backdrop-blur-md sm:flex-wrap sm:justify-center sm:gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="whitespace-nowrap shrink-0"
              onClick={handleContinueAdventure}
            >
              <Play className="h-3.5 w-3.5 text-[#64F4C3]" />
              <span>
                Go to {nextEligibleQuestId} ({recommendedTheme.name.split(' ')[0]})
              </span>
            </Button>
            <ContinueAdventureButton size="sm" compact />

            {!inspectorOpen && (
              <button
                type="button"
                onClick={() => setInspectorOpen(true)}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#A8B3CF]/25 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#F8FAFC] hover:border-[#64F4C3]"
              >
                <PanelRightOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Inspect</span>
              </button>
            )}

            {!novaOpen && (
              <button
                type="button"
                onClick={() => {
                  setNovaOpen(true);
                  onUpdateMapState?.({ novaCompanionMinimised: false });
                }}
                className="hidden items-center gap-1.5 rounded-lg border border-[#A8B3CF]/25 px-2.5 py-1.5 text-xs font-medium text-[#64F4C3] whitespace-nowrap shrink-0 md:inline-flex"
              >
                <span>NOVA</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM RIGHT: Camera Zoom, Centre, Recommended, Fullscreen, View Toggle */}
      {!isTravelling && (
        <div className="pointer-events-none absolute right-3 bottom-[calc(8.75rem+env(safe-area-inset-bottom))] z-20 hidden items-center gap-1.5 sm:flex lg:bottom-3">
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[#A8B3CF]/22 bg-[#070C18]/90 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              title="Zoom in"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#64F4C3]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <span className="min-w-[42px] text-center font-mono text-[11px] tabular-nums text-[#A8B3CF]">
              {Math.round(cameraZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              title="Zoom out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#64F4C3]"
            >
              <Minus className="h-4 w-4" />
            </button>

            <div className="h-4 w-px bg-[#A8B3CF]/20" aria-hidden="true" />

            <button
              type="button"
              onClick={() => mapRef.current?.centreOnPlayer()}
              title="Centre on explorer"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#F8FAFC] whitespace-nowrap shrink-0 hover:bg-[#17223B] hover:text-[#64F4C3]"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Centre</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedWorldIndex(recommendedWorldIndex);
                mapRef.current?.focusWorld(recommendedWorldIndex);
              }}
              title="Show recommended world"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#FBBF24] whitespace-nowrap shrink-0 hover:bg-[#17223B]"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Next</span>
            </button>

            <button
              type="button"
              onClick={() => mapRef.current?.fitCamera()}
              aria-label="Reset camera"
              title="Reset camera"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#22D3EE]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#22D3EE]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>

            <div className="h-4 w-px bg-[#A8B3CF]/20" aria-hidden="true" />

            <button
              type="button"
              onClick={() => handleToggleViewMode('list')}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A8B3CF]/20 px-2.5 text-xs font-semibold text-[#F8FAFC] whitespace-nowrap shrink-0 hover:border-[#64F4C3]"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>List View</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
