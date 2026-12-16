import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  findWorldTravelPolyline,
  UNIVERSE_HEIGHT,
  UNIVERSE_WIDTH,
  WORLD_THEMES,
  type WorldProgressSnapshot,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import {
  MapExplorerSprite,
  useCharacterTravel,
} from './CharacterTravelController';
import { IsometricWorldIsland } from './IsometricWorldIslands';
import { UniverseEnvironmentLayers } from './UniverseEnvironmentLayers';

const MIN_ZOOM = 0.52;
const MAX_ZOOM = 2.2;

export interface UniverseCameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface InteractiveUniverseMapHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  fitCamera: () => void;
  focusWorld: (worldIndex: number) => void;
  centreOnPlayer: () => void;
  travelToWorld: (worldIndex: number, enterOnArrive?: boolean) => void;
  skipTravel: () => void;
  cancelTravel: () => void;
}

interface InteractiveUniverseMapProps {
  user: UserProfile;
  snapshots: WorldProgressSnapshot[];
  selectedWorldIndex: number;
  activePlayerWorldIndex: number;
  recommendedWorldIndex: number;
  highlightRouteOnly: boolean;
  onSelectWorld: (worldIndex: number) => void;
  onEnterWorld: (worldIndex: number) => void;
  onArriveWorld?: (worldIndex: number) => void;
  onTravelStateChange?: (travelling: boolean) => void;
  onCameraChange?: (camera: UniverseCameraState) => void;
}

export const InteractiveUniverseMap = forwardRef<
  InteractiveUniverseMapHandle,
  InteractiveUniverseMapProps
>(function InteractiveUniverseMap(
  {
    user,
    snapshots,
    selectedWorldIndex,
    activePlayerWorldIndex,
    recommendedWorldIndex,
    highlightRouteOnly,
    onSelectWorld,
    onEnterWorld,
    onArriveWorld,
    onTravelStateChange,
    onCameraChange,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pointerStartRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const didDragRef = useRef<boolean>(false);

  const reducedMotion = Boolean(user.preferences.reducedMotion);
  const instantTravel = Boolean(user.preferences.instantTravel || reducedMotion);
  const lowPerformanceMode = Boolean(user.preferences.lowPerformanceMode);

  const [playerWorldIndex, setPlayerWorldIndex] = useState<number>(activePlayerWorldIndex);
  const [hoveredWorldIndex, setHoveredWorldIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const getFitZoom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return 0.78;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return 0.78;
    const fitScale = Math.min(rect.width / UNIVERSE_WIDTH, rect.height / UNIVERSE_HEIGHT);
    return Number(Math.max(MIN_ZOOM, Math.min(1.12, fitScale * 1.15)).toFixed(3));
  }, []);

  const [camera, setCamera] = useState<UniverseCameraState>(() => {
    const savedX = user.mapState?.cameraX;
    const savedY = user.mapState?.cameraY;
    const savedZoom = user.mapState?.cameraZoom;
    const fitZ = 0.78;
    const initialZoom =
      typeof savedZoom === 'number' && Number.isFinite(savedZoom)
        ? Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, savedZoom))
        : fitZ;
    const isAtFit = initialZoom <= fitZ + 0.01;
    return {
      x: isAtFit ? 0 : (typeof savedX === 'number' ? savedX : 0),
      y: isAtFit ? 0 : (typeof savedY === 'number' ? savedY : 0),
      zoom: initialZoom,
    };
  });

  const clampPan = useCallback((x: number, y: number, zoom: number): UniverseCameraState => {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
    const fitZ = getFitZoom();
    // When zoomed out or at screen fit (<= fitZ + 0.01), lock map to screen fit (x: 0, y: 0)
    if (z <= fitZ + 0.01) {
      return {
        x: 0,
        y: 0,
        zoom: Number(z.toFixed(3)),
      };
    }
    // When zoomed in (> fitZ + 0.01), allow panning
    const zoomDelta = z - fitZ;
    const maxPanX = Math.max(120, 850 * zoomDelta);
    const maxPanY = Math.max(90, 600 * zoomDelta);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
      zoom: Number(z.toFixed(3)),
    };
  }, [getFitZoom]);

  const fitCamera = useCallback(() => {
    const fitZ = getFitZoom();
    setCamera({ x: 0, y: 0, zoom: fitZ });
  }, [getFitZoom]);

  // Only fit automatically on initial mount when there is no saved camera
  const didInitialFitRef = useRef(typeof user.mapState?.cameraZoom === 'number');
  useEffect(() => {
    if (!didInitialFitRef.current) {
      didInitialFitRef.current = true;
      fitCamera();
    }
  }, [fitCamera]);

  useEffect(() => {
    onCameraChange?.(camera);
  }, [camera, onCameraChange]);

  const focusWorld = useCallback(
    (worldIndex: number, minZoom = 0.94) => {
      const coords = WORLD_THEMES[worldIndex]?.coords;
      if (!coords) return;
      const el = containerRef.current;
      const rect = el?.getBoundingClientRect();
      const baseScale = rect
        ? Math.min(rect.width / UNIVERSE_WIDTH, rect.height / UNIVERSE_HEIGHT)
        : 0.6;
      setCamera((prev) => {
        const nextZoom = Math.max(prev.zoom, minZoom);
        const factor = Math.max(0.45, baseScale * nextZoom);
        const offsetX = (UNIVERSE_WIDTH / 2 - coords.x) * factor * 0.72;
        const offsetY = (UNIVERSE_HEIGHT / 2 - coords.y) * factor * 0.72;
        return clampPan(offsetX, offsetY, nextZoom);
      });
    },
    [clampPan]
  );

  const initialAnchor =
    WORLD_THEMES[activePlayerWorldIndex]?.characterAnchor ?? WORLD_THEMES[0].characterAnchor;

  const {
    position: explorerPos,
    movementState,
    facingLeft,
    activePath,
    isTravelling,
    travelAlong,
    skipTravel,
    cancelTravel,
    snapTo,
  } = useCharacterTravel({
    initialPosition: initialAnchor,
    instantTravel,
    onPositionStep: useCallback(
      (pt: { x: number; y: number }) => {
        const el = containerRef.current;
        const rect = el?.getBoundingClientRect();
        const baseScale = rect
          ? Math.min(rect.width / UNIVERSE_WIDTH, rect.height / UNIVERSE_HEIGHT)
          : 0.6;
        setCamera((prev) => {
          const factor = Math.max(0.45, baseScale * prev.zoom);
          const targetX = (UNIVERSE_WIDTH / 2 - pt.x) * factor * 0.55;
          const targetY = (UNIVERSE_HEIGHT / 2 - pt.y) * factor * 0.55;
          return clampPan(
            prev.x + (targetX - prev.x) * 0.14,
            prev.y + (targetY - prev.y) * 0.14,
            prev.zoom
          );
        });
      },
      [clampPan]
    ),
  });

  useEffect(() => {
    onTravelStateChange?.(isTravelling);
  }, [isTravelling, onTravelStateChange]);

  useEffect(() => {
    if (!isTravelling && activePlayerWorldIndex !== playerWorldIndex) {
      setPlayerWorldIndex(activePlayerWorldIndex);
      const targetAnchor =
        WORLD_THEMES[activePlayerWorldIndex]?.characterAnchor ?? WORLD_THEMES[0].characterAnchor;
      snapTo(targetAnchor);
    }
  }, [activePlayerWorldIndex, isTravelling, playerWorldIndex, snapTo]);

  const travelToWorld = useCallback(
    (worldIndex: number, enterOnArrive = false) => {
      const snap = snapshots[worldIndex];
      onSelectWorld(worldIndex);

      if (snap?.state === 'locked') {
        focusWorld(worldIndex, 0.96);
        if (enterOnArrive) {
          onEnterWorld(worldIndex);
        }
        return;
      }

      if (playerWorldIndex === worldIndex && !isTravelling) {
        focusWorld(worldIndex, 0.96);
        if (enterOnArrive) {
          onEnterWorld(worldIndex);
        }
        return;
      }

      const polyline = findWorldTravelPolyline(playerWorldIndex, worldIndex);
      travelAlong(polyline, {
        usePortalFinish: enterOnArrive,
        celebrateOnArrive: !enterOnArrive,
        onArrive: () => {
          setPlayerWorldIndex(worldIndex);
          onArriveWorld?.(worldIndex);
          if (enterOnArrive) {
            onEnterWorld(worldIndex);
          }
        },
      });
    },
    [
      focusWorld,
      isTravelling,
      onArriveWorld,
      onEnterWorld,
      onSelectWorld,
      playerWorldIndex,
      snapshots,
      travelAlong,
    ]
  );

  useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom + 0.22)),
      zoomOut: () => setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom - 0.22)),
      resetCamera: () => setCamera({ x: 0, y: 0, zoom: 0.82 }),
      fitCamera,
      focusWorld: (idx: number) => focusWorld(idx, 0.96),
      centreOnPlayer: () => {
        focusWorld(playerWorldIndex, 0.98);
        onSelectWorld(playerWorldIndex);
      },
      travelToWorld,
      skipTravel,
      cancelTravel,
    }),
    [cancelTravel, clampPan, fitCamera, focusWorld, onSelectWorld, playerWorldIndex, skipTravel, travelToWorld]
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = { x: e.clientX, y: e.clientY };
    pointersRef.current.set(e.pointerId, pt);
    pointerStartRef.current.set(e.pointerId, pt);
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
      const startPt = pointerStartRef.current.get(e.pointerId);
      if (startPt && Math.hypot(e.clientX - startPt.x, e.clientY - startPt.y) > 8) {
        didDragRef.current = true;
      }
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
    pointerStartRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.14 : -0.14;
    setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom + factor));
  };

  const handleIslandKeyDown = (
    e: ReactKeyboardEvent<SVGGElement>,
    worldIndex: number
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      travelToWorld(worldIndex, selectedWorldIndex === worldIndex);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (worldIndex + 1) % WORLD_THEMES.length;
      onSelectWorld(next);
      focusWorld(next, 0.9);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (worldIndex - 1 + WORLD_THEMES.length) % WORLD_THEMES.length;
      onSelectWorld(prev);
      focusWorld(prev, 0.9);
    }
  };

  const hoveredTheme = hoveredWorldIndex !== null ? WORLD_THEMES[hoveredWorldIndex] : null;
  const hoveredSnap = hoveredWorldIndex !== null ? snapshots[hoveredWorldIndex] : null;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      style={{ touchAction: 'none' }}
      className={`relative h-full w-full select-none overflow-hidden bg-[#050814] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Interactive panoramic six-world atlas. Drag to pan, scroll or pinch to zoom, select any world to travel or explore."
    >
      {/* Transformed Spatial SVG Universe */}
      <div
        className={`h-full w-full origin-center ${
          isDragging || reducedMotion
            ? 'transition-none'
            : 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
        }`}
        style={{
          transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.zoom})`,
        }}
      >
        <svg
          viewBox={`0 0 ${UNIVERSE_WIDTH} ${UNIVERSE_HEIGHT}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          <UniverseEnvironmentLayers
            user={user}
            snapshots={snapshots}
            highlightRouteOnly={highlightRouteOnly}
            recommendedWorldIndex={recommendedWorldIndex}
            activeTravelPath={activePath}
            lowPerformanceMode={lowPerformanceMode}
            reducedMotion={reducedMotion}
          />

          {/* Six Connected Learning Regions */}
          {WORLD_THEMES.map((theme, idx) => {
            const snap = snapshots[idx];
            if (!snap) return null;
            const isSelected = selectedWorldIndex === idx;
            const isRecommended = recommendedWorldIndex === idx;
            const dimmed =
              (highlightRouteOnly && !snap.isOnCareerRoute) ||
              (hoveredWorldIndex !== null && hoveredWorldIndex !== idx && !isSelected);

            const pct =
              snap.totalLevels > 0
                ? Math.round((snap.completedLevels / snap.totalLevels) * 100)
                : 0;
            const ringCircumference = 2 * Math.PI * 15;
            const ringOffset = ringCircumference * (1 - pct / 100);

            return (
              <g
                key={theme.name}
                transform={`translate(${theme.coords.x} ${theme.coords.y}) scale(${isSelected ? 1.04 : 1})`}
                role="button"
                tabIndex={0}
                aria-label={`${theme.name}, ${snap.state.replace('_', ' ')}, ${snap.completedLevels} of ${snap.totalLevels} levels completed, ${snap.totalXp} XP`}
                onPointerEnter={() => setHoveredWorldIndex(idx)}
                onPointerLeave={() => setHoveredWorldIndex((prev) => (prev === idx ? null : prev))}
                onClick={() => {
                  if (didDragRef.current) return;
                  travelToWorld(idx, playerWorldIndex === idx && selectedWorldIndex === idx);
                }}
                onDoubleClick={() => {
                  if (didDragRef.current) return;
                  travelToWorld(idx, true);
                }}
                onKeyDown={(e) => handleIslandKeyDown(e, idx)}
                style={{ opacity: dimmed ? 0.48 : 1 }}
                className="cursor-pointer outline-none transition-opacity duration-200 focus-visible:opacity-100"
              >
                <IsometricWorldIsland
                  worldIndex={idx}
                  state={snap.state}
                  selected={isSelected}
                  onCareerRoute={snap.isOnCareerRoute}
                  isRecommended={isRecommended}
                  isOptionalForCareer={snap.isOptionalForCareer}
                  lowPerformanceMode={lowPerformanceMode}
                  reducedMotion={reducedMotion}
                />

                {/* Region Nameplate & Dual-Coded Progress Ring */}
                <g transform="translate(0 152)">
                  <rect
                    x="-124"
                    y="-24"
                    width="248"
                    height="52"
                    rx="12"
                    fill="#070C18"
                    fillOpacity="0.93"
                    stroke={isSelected ? theme.palette.primary : isRecommended ? '#FBBF24' : '#334155'}
                    strokeWidth={isSelected || isRecommended ? 2 : 1.2}
                  />

                  <g transform="translate(-94 2)">
                    <circle cx="0" cy="0" r="15" fill="#10182B" stroke="#1E293B" strokeWidth="3.2" />
                    <circle
                      cx="0"
                      cy="0"
                      r="15"
                      fill="none"
                      stroke={
                        snap.state === 'completed'
                          ? '#FBBF24'
                          : snap.state === 'locked'
                          ? '#64748B'
                          : theme.palette.primary
                      }
                      strokeWidth="3.2"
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
                      fontSize="9.5"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {snap.completedLevels}/{snap.totalLevels}
                    </text>
                  </g>

                  <text
                    x="-68"
                    y="-3"
                    fill="#F8FAFC"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
                  >
                    {theme.name}
                  </text>
                  <text
                    x="-68"
                    y="16"
                    fill={
                      snap.state === 'completed'
                        ? '#FBBF24'
                        : snap.state === 'in_progress'
                        ? '#64F4C3'
                        : snap.state === 'available'
                        ? '#7DD3FC'
                        : '#94A3B8'
                    }
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {snap.state === 'completed'
                      ? `Mastered · ${snap.totalXp.toLocaleString()} XP`
                      : snap.state === 'in_progress'
                      ? `In progress · ${snap.earnedXp}/${snap.totalXp} XP`
                      : snap.state === 'available'
                      ? snap.isOptionalForCareer
                        ? `Optional track · ${snap.totalXp.toLocaleString()} XP`
                        : `Available · ${snap.totalXp.toLocaleString()} XP`
                      : `Locked · Needs ${snap.missingPrerequisites.slice(0, 2).join(', ')}`}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Animated Explorer Character & NOVA Companion Sprite */}
          <MapExplorerSprite
            user={user}
            position={explorerPos}
            movementState={movementState}
            facingLeft={facingLeft}
            scale={0.78}
            accentColor={WORLD_THEMES[playerWorldIndex]?.palette.primary ?? '#64F4C3'}
            showNovaCompanion
            lowPerformanceMode={lowPerformanceMode}
            reducedMotion={reducedMotion}
          />
        </svg>
      </div>

      {/* Subtle Hover Region Preview Card (Non-blocking corner overlay) */}
      {hoveredTheme && hoveredSnap && !isTravelling && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 left-1/2 z-20 hidden -translate-x-1/2 rounded-xl border border-[#A8B3CF]/25 bg-[#070C18]/90 px-4 py-2 text-xs shadow-xl backdrop-blur-md md:block"
        >
          <span className="font-semibold text-[#F8FAFC]">{hoveredTheme.name}</span>
          <span className="mx-2 text-[#64748B]">·</span>
          <span className="font-mono text-[#64F4C3]">
            {hoveredSnap.completedLevels}/{hoveredSnap.totalLevels} levels
          </span>
          <span className="mx-2 text-[#64748B]">·</span>
          <span className="font-mono text-[#FBBF24]">
            {hoveredSnap.totalXp.toLocaleString()} XP
          </span>
          <span className="mx-2 text-[#64748B]">·</span>
          <span className="text-[#A8B3CF]">
            {hoveredSnap.state === 'locked'
              ? `Requires ${hoveredSnap.missingPrerequisites.join(', ')} (Preview available)`
              : playerWorldIndex === hoveredWorldIndex
              ? 'Click again or double-click to enter world'
              : 'Click to travel here'}
          </span>
        </div>
      )}
    </div>
  );
});
