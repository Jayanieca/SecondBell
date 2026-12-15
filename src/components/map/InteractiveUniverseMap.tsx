import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { isLevelCompleted } from '../../data/loadCurriculum';
import {
  WORLD_CONNECTIONS,
  WORLD_THEMES,
  type WorldProgressSnapshot,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from '../artwork/CharacterPortrait';
import { IsometricWorldIsland } from './IsometricWorldIslands';

const MAP_WIDTH = 1400;
const MAP_HEIGHT = 860;
const MIN_ZOOM = 0.65;
const MAX_ZOOM = 2.05;

interface InteractiveUniverseMapProps {
  user: UserProfile;
  snapshots: WorldProgressSnapshot[];
  selectedWorldIndex: number;
  activePlayerWorldIndex: number;
  highlightRouteOnly: boolean;
  onSelectWorld: (worldIndex: number) => void;
  onEnterWorld: (worldIndex: number) => void;
}

export function InteractiveUniverseMap({
  user,
  snapshots,
  selectedWorldIndex,
  activePlayerWorldIndex,
  highlightRouteOnly,
  onSelectWorld,
  onEnterWorld,
}: InteractiveUniverseMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const didDragRef = useRef<boolean>(false);

  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [isDragging, setIsDragging] = useState(false);

  const stars = useMemo(() => {
    let seed = 9137;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 110 }, (_, idx) => ({
      x: rand() * MAP_WIDTH,
      y: rand() * MAP_HEIGHT,
      r: 0.7 + rand() * 1.5,
      twinkle: idx % 5 === 0,
      delay: `${(idx % 6) * 0.55}s`,
    }));
  }, []);

  const fitMapToContainer = useCallback(() => {
    const el = containerRef.current;
    if (!el) {
      setCamera({ x: 0, y: 0, zoom: 1 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const fitScale = Math.min(rect.width / MAP_WIDTH, rect.height / MAP_HEIGHT);
    const clampedZoom = Math.max(
      MIN_ZOOM,
      Math.min(1.18, fitScale < 0.75 ? 0.92 : 1)
    );
    setCamera({ x: 0, y: 0, zoom: clampedZoom });
  }, []);

  useEffect(() => {
    fitMapToContainer();
  }, [fitMapToContainer]);

  const clampPan = useCallback((x: number, y: number, zoom: number) => {
    const maxPanX = 480 * zoom;
    const maxPanY = 320 * zoom;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
      zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom)),
    };
  }, []);

  const zoomBy = (delta: number) => {
    setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom + delta));
  };

  const resetCamera = () => {
    setCamera({ x: 0, y: 0, zoom: 1 });
  };

  const focusWorld = (worldIndex: number) => {
    const coords = WORLD_THEMES[worldIndex]?.coords;
    if (!coords) return;
    const offsetX = (MAP_WIDTH / 2 - coords.x) * 0.55;
    const offsetY = (MAP_HEIGHT / 2 - coords.y) * 0.55;
    setCamera((prev) => clampPan(offsetX, offsetY, Math.max(prev.zoom, 1.05)));
    onSelectWorld(worldIndex);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    didDragRef.current = false;

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = [...pointersRef.current.values()];
      pinchStartDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartZoomRef.current = camera.zoom;
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    const prevPt = pointersRef.current.get(e.pointerId)!;
    const dx = e.clientX - prevPt.x;
    const dy = e.clientY - prevPt.y;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      if (Math.hypot(dx, dy) > 2) didDragRef.current = true;
      setCamera((prev) => clampPan(prev.x + dx, prev.y + dy, prev.zoom));
    } else if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextZoom =
        pinchStartZoomRef.current * (dist / Math.max(1, pinchStartDistRef.current));
      didDragRef.current = true;
      setCamera((prev) => clampPan(prev.x, prev.y, nextZoom));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.12 : -0.12;
    setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom + factor));
  };

  const handleIslandKeyDown = (
    e: ReactKeyboardEvent<SVGGElement>,
    worldIndex: number
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (selectedWorldIndex === worldIndex) {
        onEnterWorld(worldIndex);
      } else {
        onSelectWorld(worldIndex);
      }
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onSelectWorld((worldIndex + 1) % WORLD_THEMES.length);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onSelectWorld((worldIndex - 1 + WORLD_THEMES.length) % WORLD_THEMES.length);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      style={{ touchAction: 'none' }}
      className={`relative h-[500px] w-full select-none overflow-hidden rounded-[20px] border border-[#A8B3CF]/20 bg-[radial-gradient(ellipse_at_50%_40%,#1A274A_0%,#0C1326_55%,#070B16_100%)] shadow-2xl sm:h-[600px] lg:h-[660px] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Interactive isometric world atlas. Drag to pan, scroll or pinch to zoom, or select any world island."
    >
      {/* Top-Left Legend */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 hidden flex-wrap items-center gap-3 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A]/80 px-3 py-2 text-[11px] text-[#A8B3CF] backdrop-blur-md sm:flex">
        <span className="font-semibold text-[#F8FAFC]">Drag to pan</span>
        <span aria-hidden="true">·</span>
        <span>Scroll / pinch to zoom</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#64F4C3]">Dashed ring = active career route</span>
      </div>

      {/* Top-Right Map Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A]/85 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => zoomBy(0.2)}
          aria-label="Zoom in"
          title="Zoom in"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#64F4C3]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <span className="min-w-[44px] text-center font-mono text-[11px] tabular-nums text-[#A8B3CF]">
          {Math.round(camera.zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomBy(-0.2)}
          aria-label="Zoom out"
          title="Zoom out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#64F4C3]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="h-4 w-px bg-[#A8B3CF]/20" aria-hidden="true" />
        <button
          type="button"
          onClick={fitMapToContainer}
          title="Fit map to screen"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#22D3EE]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Fit</span>
        </button>
        <button
          type="button"
          onClick={resetCamera}
          title="Reset camera"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#17223B] hover:text-[#22D3EE]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Transformed Spatial SVG Universe */}
      <div
        className="h-full w-full origin-center transition-transform duration-75 ease-out"
        style={{
          transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.zoom})`,
        }}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="nebula-emerald" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nebula-violet" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nebula-gold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Atmospheric Nebulas */}
          <ellipse cx="260" cy="480" rx="280" ry="180" fill="url(#nebula-emerald)" />
          <ellipse cx="1040" cy="220" rx="300" ry="190" fill="url(#nebula-violet)" />
          <ellipse cx="1140" cy="540" rx="260" ry="170" fill="url(#nebula-gold)" />

          {/* Deep Space Stars */}
          <g aria-hidden="true">
            {stars.map((s, idx) => (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#F8FAFC"
                className={s.twinkle ? 'sb-twinkle' : undefined}
                style={s.twinkle ? { animationDelay: s.delay } : { opacity: 0.45 }}
              />
            ))}
          </g>

          {/* Drifting Atmospheric Clouds */}
          <g className="sb-cloud-drift" opacity="0.12" aria-hidden="true">
            <ellipse cx="320" cy="340" rx="140" ry="24" fill="#94A3B8" />
            <ellipse cx="870" cy="410" rx="170" ry="26" fill="#94A3B8" />
            <ellipse cx="640" cy="145" rx="150" ry="22" fill="#BAE6FD" />
          </g>

          {/* Glowing Pathways, Bridges & Portals between Worlds */}
          <g aria-hidden="true">
            {WORLD_CONNECTIONS.map((conn) => {
              const fromTheme = WORLD_THEMES[conn.from];
              const toTheme = WORLD_THEMES[conn.to];
              if (!fromTheme || !toTheme) return null;

              const midX = (fromTheme.coords.x + toTheme.coords.x) / 2;
              const midY = (fromTheme.coords.y + toTheme.coords.y) / 2 - 44;
              const pathD = `M ${fromTheme.coords.x} ${fromTheme.coords.y} Q ${midX} ${midY} ${toTheme.coords.x} ${toTheme.coords.y}`;

              const reqMet =
                conn.requiredIds.length === 0 ||
                conn.requiredIds.some((reqId) => isLevelCompleted(reqId, user));

              const fromRoute = snapshots[conn.from]?.isOnCareerRoute;
              const toRoute = snapshots[conn.to]?.isOnCareerRoute;
              const dimmed = highlightRouteOnly && !(fromRoute && toRoute);

              return (
                <g key={`${conn.from}-${conn.to}`} opacity={dimmed ? 0.22 : 1}>
                  {/* Outer glow beam */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={reqMet ? '#22D3EE' : '#475569'}
                    strokeWidth={reqMet ? 7 : 3}
                    strokeOpacity={reqMet ? 0.16 : 0.2}
                    strokeLinecap="round"
                  />
                  {/* Animated flowing energy line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={reqMet ? '#64F4C3' : '#64748B'}
                    strokeWidth={reqMet ? 2.6 : 1.6}
                    strokeDasharray={reqMet ? '10 8' : '5 8'}
                    className={reqMet ? 'sb-path-flow' : undefined}
                  />
                  {/* Mid-path portal glyph */}
                  <circle
                    cx={midX}
                    cy={midY + 22}
                    r={reqMet ? 5 : 3.5}
                    fill={reqMet ? '#64F4C3' : '#334155'}
                    stroke="#080D1A"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </g>

          {/* Six Floating Isometric Worlds */}
          {WORLD_THEMES.map((theme, idx) => {
            const snap = snapshots[idx];
            if (!snap) return null;
            const isSelected = selectedWorldIndex === idx;
            const isPlayerHere = activePlayerWorldIndex === idx;
            const dimmed = highlightRouteOnly && !snap.isOnCareerRoute;

            const pct =
              snap.totalLevels > 0
                ? Math.round((snap.completedLevels / snap.totalLevels) * 100)
                : 0;
            const ringCircumference = 2 * Math.PI * 14;
            const ringOffset = ringCircumference * (1 - pct / 100);

            return (
              <g
                key={theme.name}
                transform={`translate(${theme.coords.x} ${theme.coords.y})`}
                role="button"
                tabIndex={0}
                aria-label={`${theme.name}, ${snap.state.replace('_', ' ')}, ${snap.completedLevels} of ${snap.totalLevels} levels completed`}
                onClick={() => {
                  if (didDragRef.current) return;
                  onSelectWorld(idx);
                }}
                onDoubleClick={() => {
                  if (didDragRef.current) return;
                  onEnterWorld(idx);
                }}
                onKeyDown={(e) => handleIslandKeyDown(e, idx)}
                style={{ opacity: dimmed ? 0.35 : 1 }}
                className="cursor-pointer outline-none transition-opacity duration-200 focus-visible:opacity-100"
              >
                <IsometricWorldIsland
                  worldIndex={idx}
                  state={snap.state}
                  selected={isSelected}
                  onCareerRoute={snap.isOnCareerRoute}
                />

                {/* Player Character positioned on the Active World */}
                {isPlayerHere && (
                  <g transform="translate(-32 -44)">
                    <ellipse
                      cx="32"
                      cy="74"
                      rx="22"
                      ry="6"
                      fill="#64F4C3"
                      opacity="0.38"
                    />
                    <g transform="scale(0.64)">
                      <PersonGraphic profile={user} />
                    </g>
                  </g>
                )}

                {/* Island Nameplate & Progress Ring below cliff */}
                <g transform="translate(0 132)">
                  <rect
                    x="-110"
                    y="-22"
                    width="220"
                    height="48"
                    rx="12"
                    fill="#080D1A"
                    fillOpacity="0.92"
                    stroke={isSelected ? theme.palette.primary : '#334155'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />

                  {/* Progress Ring on Left of Nameplate */}
                  <g transform="translate(-82 2)">
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      fill="#10182B"
                      stroke="#1E293B"
                      strokeWidth="3"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      fill="none"
                      stroke={
                        snap.state === 'completed'
                          ? '#FBBF24'
                          : snap.state === 'locked'
                          ? '#64748B'
                          : theme.palette.primary
                      }
                      strokeWidth="3"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90)"
                      strokeLinecap="round"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {snap.completedLevels}/{snap.totalLevels}
                    </text>
                  </g>

                  {/* World Title & XP/Status Subtitle */}
                  <text
                    x="-58"
                    y="-2"
                    fill="#F8FAFC"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="Space Grotesk, sans-serif"
                  >
                    {theme.name}
                  </text>
                  <text
                    x="-58"
                    y="15"
                    fill={
                      snap.state === 'completed'
                        ? '#FBBF24'
                        : snap.state === 'in_progress'
                        ? '#64F4C3'
                        : snap.state === 'available'
                        ? '#7DD3FC'
                        : '#94A3B8'
                    }
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {snap.state === 'completed'
                      ? `Completed · ${snap.totalXp.toLocaleString()} XP`
                      : snap.state === 'in_progress'
                      ? `In progress · ${snap.totalXp.toLocaleString()} XP`
                      : snap.state === 'available'
                      ? `Available · ${snap.totalXp.toLocaleString()} XP`
                      : `Locked · Needs ${snap.missingPrerequisites.slice(0, 2).join(', ')}`}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom-Left Interactive Minimap */}
      <div className="absolute bottom-3 left-3 z-20 hidden rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A]/85 p-2 backdrop-blur-md md:block">
        <div className="mb-1 flex items-center justify-between text-[10px] font-mono text-[#A8B3CF]">
          <span>MINIMAP</span>
          <span>6 WORLDS</span>
        </div>
        <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="h-[88px] w-[144px] rounded-lg bg-[#0E1629]">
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
                strokeWidth="10"
              />
            );
          })}
          {WORLD_THEMES.map((theme, idx) => {
            const snap = snapshots[idx];
            const active = selectedWorldIndex === idx;
            return (
              <g
                key={`mm-node-${idx}`}
                onClick={() => focusWorld(idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={theme.coords.x}
                  cy={theme.coords.y}
                  r={active ? 54 : 38}
                  fill={snap?.state === 'locked' ? '#64748B' : theme.palette.primary}
                  stroke="#F8FAFC"
                  strokeWidth={active ? 18 : 8}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
