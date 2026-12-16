import {
  forwardRef,
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  Flag,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  getMissingPrerequisites,
  getNextEligibleQuest,
  getRoute,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
  worlds,
} from '../../data/loadCurriculum';
import {
  findRegionalTravelPolyline,
  getQuestNodeArchetype,
  LEVEL_LANDMARKS,
  REGION_HEIGHT,
  REGION_WIDTH,
  WORLD_THEMES,
  type LandmarkMotif,
  type QuestNodeArchetype,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { Button } from '../ui/Button';
import {
  MapExplorerSprite,
  useCharacterTravel,
} from './CharacterTravelController';

const LazyRegionArt = [
  lazy(() =>
    import('./regions/ForestRegionArt').then((m) => ({ default: m.ForestRegionArt }))
  ),
  lazy(() =>
    import('./regions/MountainsRegionArt').then((m) => ({ default: m.MountainsRegionArt }))
  ),
  lazy(() =>
    import('./regions/KingdomRegionArt').then((m) => ({ default: m.KingdomRegionArt }))
  ),
  lazy(() =>
    import('./regions/CityRegionArt').then((m) => ({ default: m.CityRegionArt }))
  ),
  lazy(() =>
    import('./regions/AIDimensionRegionArt').then((m) => ({ default: m.AIDimensionRegionArt }))
  ),
  lazy(() =>
    import('./regions/CitadelRegionArt').then((m) => ({ default: m.CitadelRegionArt }))
  ),
];

const MIN_ZOOM = 0.72;
const MAX_ZOOM = 2.2;

export interface WorldJourneyMapHandle {
  travelToLevel: (levelId: string, openOnArrive?: boolean) => void;
  focusLevel: (levelId: string) => void;
  centreOnPlayer: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  skipTravel: () => void;
}

interface WorldJourneyMapProps {
  worldIndex: number;
  user: UserProfile;
  selectedLevelId?: string;
  onSelectLevel?: (levelId: string) => void;
  onArriveLevel?: (levelId: string) => void;
  onTravelStateChange?: (travelling: boolean) => void;
  onOpenQuest: (levelId: string) => void;
  onOpenArena: (levelId: string) => void;
  onOpenBoss: (levelId: string) => void;
  immersiveHeightClass?: string;
}

function MotifGlyph({
  motif,
  accent,
  locked,
}: {
  motif: LandmarkMotif;
  accent: string;
  locked: boolean;
}) {
  const stroke = locked ? '#64748B' : accent;
  const fill = locked ? '#1E293B' : '#0F1B33';

  switch (motif) {
    case 'cabin':
    case 'lodge':
      return (
        <g transform="translate(0 -4)">
          <rect x="-13" y="-6" width="26" height="16" rx="2" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <polygon points="-16,-6 0,-20 16,-6" fill={locked ? '#334155' : '#0F766E'} stroke={stroke} strokeWidth="1.4" />
          <rect x="-3" y="1" width="6" height="9" fill={locked ? '#475569' : '#FDE68A'} />
        </g>
      );
    case 'tree':
    case 'grove':
    case 'branch_tree':
      return (
        <g transform="translate(0 -4)">
          <rect x="-3" y="2" width="6" height="10" fill="#5C3A21" />
          <polygon points="-14,4 0,-18 14,4" fill={locked ? '#334155' : '#0F766E'} stroke={stroke} strokeWidth="1.3" />
          <polygon points="-10,-6 0,-23 10,-6" fill={locked ? '#475569' : '#64F4C3'} opacity="0.85" />
        </g>
      );
    case 'tower':
    case 'spire':
    case 'grid_tower':
    case 'watchtower':
    case 'clock_tower':
      return (
        <g transform="translate(0 -2)">
          <rect x="-8" y="-14" width="16" height="24" rx="2" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <polygon points="-11,-14 0,-26 11,-14" fill={stroke} />
          <circle cx="0" cy="-4" r="3" fill={locked ? '#64748B' : '#FBBF24'} />
        </g>
      );
    case 'cavern':
    case 'vault':
    case 'sanctum':
    case 'lock_chamber':
      return (
        <g transform="translate(0 -2)">
          <path d="M-15 10 L-10 -14 L0 -22 L10 -14 L15 10 Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <path d="M-6 10 V0 A6 6 0 0 1 6 0 V10 Z" fill="#050814" stroke={stroke} strokeWidth="1.2" />
        </g>
      );
    case 'arena':
    case 'rotunda':
    case 'plaza':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="18" ry="8" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <polygon points="0,-19 6,-7 -6,-7" fill={locked ? '#64748B' : '#FBBF24'} />
        </g>
      );
    case 'portal':
    case 'gateway':
    case 'nexus':
    case 'neural_core':
      return (
        <g>
          <circle cx="0" cy="-2" r="14" fill={fill} stroke={stroke} strokeWidth="2" />
          <circle cx="0" cy="-2" r="7" fill={stroke} opacity="0.4" />
          <circle cx="0" cy="-2" r="3" fill="#F8FAFC" />
        </g>
      );
    default:
      return (
        <g>
          <polygon points="0,-16 14,-5 9,11 -9,11 -14,-5" fill={fill} stroke={stroke} strokeWidth="1.7" />
          <circle cx="0" cy="-1" r="4" fill={stroke} />
        </g>
      );
  }
}

const NodeMarker = memo(function NodeMarker({
  archetype,
  motif,
  locked,
  accent,
  inProgress,
  isRecommended,
}: {
  archetype: QuestNodeArchetype;
  motif: LandmarkMotif;
  locked: boolean;
  accent: string;
  inProgress: boolean;
  isRecommended: boolean;
}) {
  return (
    <g>
      {/* Base Platform */}
      <ellipse
        cx="0"
        cy="18"
        rx="30"
        ry="11"
        fill="#070C18"
        fillOpacity="0.92"
        stroke={
          locked
            ? '#475569'
            : archetype === 'completed'
            ? '#FBBF24'
            : isRecommended
            ? '#FBBF24'
            : accent
        }
        strokeWidth={isRecommended ? 2.6 : 1.8}
      />

      {/* Landmark Architecture Glyph */}
      <g transform="translate(0 -2)">
        <MotifGlyph motif={motif} accent={accent} locked={locked} />
      </g>

      {/* Dual-Coded Status Crest (Top Right Corner of Node) */}
      {locked ? (
        <g transform="translate(22 -18)">
          <circle cx="0" cy="0" r="10" fill="#080D1A" stroke="#64748B" strokeWidth="1.6" />
          <path d="M-3 -1 V-4 A3 3 0 0 1 3 -4 V-1" fill="none" stroke="#94A3B8" strokeWidth="1.6" />
          <rect x="-4" y="-1" width="8" height="6" rx="1.4" fill="#94A3B8" />
        </g>
      ) : archetype === 'completed' ? (
        <g transform="translate(22 -18)">
          <circle cx="0" cy="0" r="10.5" fill="#064E3B" stroke="#FBBF24" strokeWidth="1.8" />
          <path d="M-4 0.5 L-1 3.5 L4.5 -3" fill="none" stroke="#64F4C3" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : archetype === 'boss_ready' ? (
        <g transform="translate(22 -18)">
          <polygon points="0,-11 10,-4 7,9 -7,9 -10,-4" fill="#3B0764" stroke="#C084FC" strokeWidth="1.8" />
          <path d="M-3.5 3.5 L3.5 -3.5 M3.5 3.5 L-3.5 -3.5" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ) : archetype === 'practice_quest' ? (
        <g transform="translate(22 -18)">
          <rect x="-8" y="-8" width="16" height="16" rx="4" fill="#082F49" stroke="#22D3EE" strokeWidth="1.6" />
          <path d="M-3 -2 L0 0 L-3 2 M1.5 2.5 H4.5" fill="none" stroke="#64F4C3" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ) : archetype === 'checkpoint' ? (
        <g transform="translate(22 -18)">
          <circle cx="0" cy="0" r="10" fill="#172554" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M-2.5 5 V-5 L4.5 -2 L-2.5 1" fill="#FBBF24" />
        </g>
      ) : inProgress ? (
        <g transform="translate(22 -18)">
          <circle cx="0" cy="0" r="9.5" fill="#082F49" stroke="#22D3EE" strokeWidth="1.8" strokeDasharray="16 8" />
          <circle cx="0" cy="0" r="3" fill="#64F4C3" />
        </g>
      ) : null}
    </g>
  );
});

export const WorldJourneyMap = forwardRef<WorldJourneyMapHandle, WorldJourneyMapProps>(
  function WorldJourneyMap(
    {
      worldIndex,
      user,
      selectedLevelId: controlledSelectedId,
      onSelectLevel,
      onArriveLevel,
      onTravelStateChange,
      onOpenQuest,
      onOpenArena,
      onOpenBoss,
      immersiveHeightClass = 'h-[520px] sm:h-[600px] lg:h-[640px]',
    },
    ref
  ) {
    const world = worlds[worldIndex];
    const theme = WORLD_THEMES[worldIndex] ?? WORLD_THEMES[0];
    const levelIds = world?.levelIds ?? [];
    const routeSeq = getRoute(user.role).sequence;
    const globalNextId = getNextEligibleQuest(user);

    const reducedMotion = Boolean(user.preferences.reducedMotion);
    const instantTravel = Boolean(user.preferences.instantTravel || reducedMotion);
    const lowPerformanceMode = Boolean(user.preferences.lowPerformanceMode);
    const animateAmbient = !reducedMotion && !lowPerformanceMode;

    const defaultEligible = useMemo(() => {
      if (
        user.mapState?.lastValidLocation &&
        levelIds.includes(user.mapState.lastValidLocation) &&
        getMissingPrerequisites(user.mapState.lastValidLocation, user).length === 0
      ) {
        return user.mapState.lastValidLocation;
      }
      if (levelIds.includes(globalNextId) && getMissingPrerequisites(globalNextId, user).length === 0) {
        return globalNextId;
      }
      return (
        levelIds.find(
          (id) => !isLevelCompleted(id, user) && getMissingPrerequisites(id, user).length === 0
        ) ??
        levelIds.find((id) => getMissingPrerequisites(id, user).length === 0) ??
        levelIds[0] ??
        'P1'
      );
    }, [globalNextId, levelIds, user]);

    const [selectedId, setSelectedId] = useState<string>(
      controlledSelectedId && levelIds.includes(controlledSelectedId)
        ? controlledSelectedId
        : defaultEligible
    );
    const [characterNodeId, setCharacterNodeId] = useState<string>(defaultEligible);

    useEffect(() => {
      if (controlledSelectedId && levelIds.includes(controlledSelectedId)) {
        setSelectedId(controlledSelectedId);
      }
    }, [controlledSelectedId, levelIds]);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const pointerStartRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const pinchStartDistRef = useRef<number | null>(null);
    const pinchStartZoomRef = useRef<number>(1);
    const didDragRef = useRef<boolean>(false);
    const [isDragging, setIsDragging] = useState(false);
    const [touchPanLocked, setTouchPanLocked] = useState(false);

    const [camera, setCamera] = useState<{ x: number; y: number; zoom: number }>({
      x: 0,
      y: 0,
      zoom: 1,
    });

    const clampPan = useCallback((x: number, y: number, zoom: number) => {
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
      const maxX = Math.max(180, 520 * z);
      const maxY = Math.max(120, 310 * z);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
        zoom: Number(z.toFixed(3)),
      };
    }, []);

    const focusPoint = useCallback(
      (pt: { x: number; y: number }, minZoom = 1.05) => {
        const el = containerRef.current;
        const rect = el?.getBoundingClientRect();
        const baseScale = rect
          ? Math.min(rect.width / REGION_WIDTH, rect.height / REGION_HEIGHT)
          : 0.7;
        setCamera((prev) => {
          const z = Math.max(prev.zoom, minZoom);
          const factor = Math.max(0.5, baseScale * z);
          return clampPan(
            (REGION_WIDTH / 2 - pt.x) * factor * 0.65,
            (REGION_HEIGHT / 2 - pt.y) * factor * 0.65,
            z
          );
        });
      },
      [clampPan]
    );

    const initialPos =
      LEVEL_LANDMARKS[defaultEligible]?.coords ??
      LEVEL_LANDMARKS[levelIds[0]]?.coords ?? { x: 160, y: 360 };

    const {
      position: explorerPos,
      movementState,
      facingLeft,
      activePath,
      isTravelling,
      travelAlong,
      skipTravel,
      snapTo,
    } = useCharacterTravel({
      initialPosition: initialPos,
      instantTravel,
      onPositionStep: useCallback(
        (pt: { x: number; y: number }) => {
          const el = containerRef.current;
          const rect = el?.getBoundingClientRect();
          const baseScale = rect
            ? Math.min(rect.width / REGION_WIDTH, rect.height / REGION_HEIGHT)
            : 0.7;
          setCamera((prev) => {
            if (prev.zoom <= 1.02) return prev;
            const factor = Math.max(0.5, baseScale * prev.zoom);
            const tx = (REGION_WIDTH / 2 - pt.x) * factor * 0.52;
            const ty = (REGION_HEIGHT / 2 - pt.y) * factor * 0.52;
            return clampPan(
              prev.x + (tx - prev.x) * 0.14,
              prev.y + (ty - prev.y) * 0.14,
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
      setSelectedId(defaultEligible);
      setCharacterNodeId(defaultEligible);
      setCamera({ x: 0, y: 0, zoom: 1 });
      const pt = LEVEL_LANDMARKS[defaultEligible]?.coords ?? initialPos;
      snapTo(pt);
    }, [worldIndex, defaultEligible, snapTo]);

    const travelToLevel = useCallback(
      (levelId: string, openOnArrive = false) => {
        if (!levelsById[levelId]) return;
        setSelectedId(levelId);
        onSelectLevel?.(levelId);

        const missing = getMissingPrerequisites(levelId, user);
        const landmark = LEVEL_LANDMARKS[levelId];
        if (missing.length > 0) {
          if (landmark) focusPoint(landmark.coords, 1.08);
          if (openOnArrive) onOpenQuest(levelId);
          return;
        }

        if (characterNodeId === levelId && !isTravelling) {
          if (landmark) focusPoint(landmark.coords, 1.08);
          if (openOnArrive) onOpenQuest(levelId);
          return;
        }

        const polyline = findRegionalTravelPolyline(worldIndex, characterNodeId, levelId);
        travelAlong(polyline, {
          usePortalFinish: openOnArrive,
          celebrateOnArrive: !openOnArrive,
          onArrive: () => {
            setCharacterNodeId(levelId);
            onArriveLevel?.(levelId);
            if (openOnArrive) onOpenQuest(levelId);
          },
        });
      },
      [
        characterNodeId,
        focusPoint,
        isTravelling,
        onArriveLevel,
        onOpenQuest,
        onSelectLevel,
        travelAlong,
        user,
        worldIndex,
      ]
    );

    useImperativeHandle(
      ref,
      () => ({
        travelToLevel,
        focusLevel: (levelId: string) => {
          const lm = LEVEL_LANDMARKS[levelId];
          if (lm) focusPoint(lm.coords, 1.12);
          setSelectedId(levelId);
          onSelectLevel?.(levelId);
        },
        centreOnPlayer: () => {
          const lm = LEVEL_LANDMARKS[characterNodeId];
          if (lm) focusPoint(lm.coords, 1.1);
          setSelectedId(characterNodeId);
          onSelectLevel?.(characterNodeId);
        },
        zoomIn: () => setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom + 0.22)),
        zoomOut: () => setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom - 0.22)),
        resetCamera: () => setCamera({ x: 0, y: 0, zoom: 1 }),
        skipTravel,
      }),
      [characterNodeId, clampPan, focusPoint, onSelectLevel, skipTravel, travelToLevel]
    );

    const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button')) return;
      if (e.pointerType === 'touch' && !touchPanLocked && camera.zoom <= 1.02) {
        return;
      }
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
      if (pointersRef.current.size < 2) pinchStartDistRef.current = null;
      if (pointersRef.current.size === 0) setIsDragging(false);
    };

    const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 0.14 : -0.14;
      setCamera((prev) => clampPan(prev.x, prev.y, prev.zoom + factor));
    };

    const ActiveRegionScene = LazyRegionArt[worldIndex] ?? LazyRegionArt[0];
    const selectedLevel = levelsById[selectedId];
    const selectedLandmark = LEVEL_LANDMARKS[selectedId];
    const selectedMissing = selectedLevel ? getMissingPrerequisites(selectedLevel.id, user) : [];
    const selectedCompleted = selectedLevel ? isLevelCompleted(selectedLevel.id, user) : false;
    const selectedArchetype = selectedLevel
      ? getQuestNodeArchetype(selectedLevel.id, user)
      : 'learning_quest';

    const recommendedInWorld = useMemo(() => {
      if (levelIds.includes(globalNextId)) return globalNextId;
      return (
        levelIds.find(
          (id) => !isLevelCompleted(id, user) && getMissingPrerequisites(id, user).length === 0
        ) ?? levelIds[0]
      );
    }, [globalNextId, levelIds, user]);

    const activeTravelD = useMemo(() => {
      if (activePath.length < 2) return '';
      return activePath
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
    }, [activePath]);

    return (
      <div className="space-y-4">
        {/* Regional Interactive Canvas */}
        <div className="sb-card relative overflow-hidden">
          {/* Compact Top Legend & Camera Controls */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#A8B3CF]/15 bg-[#070C18]/90 px-3 py-2.5 text-[11px] text-[#A8B3CF] backdrop-blur-md sm:px-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
                <Compass className="h-3.5 w-3.5 text-[#7DD3FC]" /> Learning
              </span>
              <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
                <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" /> Practice
              </span>
              <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
                <Flag className="h-3.5 w-3.5 text-[#FBBF24]" /> Checkpoint
              </span>
              <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
                <Swords className="h-3.5 w-3.5 text-[#C084FC]" /> Boss
              </span>
              <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#64F4C3]" /> Done
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {isTravelling && (
                <button
                  type="button"
                  onClick={skipTravel}
                  className="min-h-[36px] rounded-lg border border-[#FBBF24]/45 bg-[#17223B] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FBBF24] hover:border-[#FBBF24]"
                >
                  Skip Travel
                </button>
              )}
              <button
                type="button"
                onClick={() => setTouchPanLocked((v) => !v)}
                aria-pressed={touchPanLocked}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold lg:hidden ${
                  touchPanLocked
                    ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                    : 'border-[#A8B3CF]/20 text-[#A8B3CF]'
                }`}
              >
                {touchPanLocked ? 'Panning On' : 'Pan Map'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const lm = LEVEL_LANDMARKS[characterNodeId];
                  if (lm) focusPoint(lm.coords, 1.12);
                }}
                className="min-h-[36px] rounded-lg border border-[#A8B3CF]/20 px-2.5 py-1 font-mono text-[11px] text-[#F8FAFC] hover:border-[#64F4C3]"
              >
                Centre
              </button>
              <button
                type="button"
                onClick={() => {
                  if (recommendedInWorld) travelToLevel(recommendedInWorld, false);
                }}
                className="min-h-[36px] rounded-lg border border-[#FBBF24]/30 px-2.5 py-1 font-mono text-[11px] text-[#FBBF24] hover:border-[#FBBF24]"
              >
                Next: {recommendedInWorld}
              </button>
              <button
                type="button"
                onClick={() => setCamera((p) => clampPan(p.x, p.y, p.zoom + 0.22))}
                aria-label="Zoom in regional map"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#A8B3CF]/20 text-[#F8FAFC] hover:border-[#64F4C3] sm:h-8 sm:w-8"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCamera((p) => clampPan(p.x, p.y, p.zoom - 0.22))}
                aria-label="Zoom out regional map"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#A8B3CF]/20 text-[#F8FAFC] hover:border-[#64F4C3] sm:h-8 sm:w-8"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTouchPanLocked(false);
                  setCamera({ x: 0, y: 0, zoom: 1 });
                }}
                aria-label="Reset regional camera"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#A8B3CF]/20 text-[#F8FAFC] hover:border-[#22D3EE] sm:h-8 sm:w-8"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Pan & Zoom Interactive Region Viewport */}
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{
              touchAction: touchPanLocked || camera.zoom > 1.02 ? 'none' : 'pan-y',
            }}
            className={`relative w-full select-none overflow-hidden bg-[#060A14] ${immersiveHeightClass} ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            aria-label={`${world?.name} interactive regional quest map`}
          >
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
                viewBox={`0 0 ${REGION_WIDTH} ${REGION_HEIGHT}`}
                className="h-full w-full overflow-visible"
                preserveAspectRatio="xMidYMid meet"
              >
                {/* Lazy-loaded Environment Art ONLY for the Active World */}
                <Suspense fallback={<rect width={REGION_WIDTH} height={REGION_HEIGHT} fill="#070C18" />}>
                  <ActiveRegionScene
                    animateAmbient={animateAmbient}
                    lowPerformanceMode={lowPerformanceMode}
                  />
                </Suspense>

                {/* Real Prerequisite Branching Trails */}
                <g aria-hidden="true">
                  {levelIds.map((id) => {
                    const lvl = levelsById[id];
                    const to = LEVEL_LANDMARKS[id]?.coords;
                    if (!lvl || !to) return null;

                    return lvl.requires
                      .filter((reqId) => levelIds.includes(reqId))
                      .map((reqId) => {
                        const from = LEVEL_LANDMARKS[reqId]?.coords;
                        if (!from) return null;
                        const midX = (from.x + to.x) / 2;
                        const d = `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
                        const unlocked = isLevelCompleted(reqId, user);
                        const onCareerBranch = routeSeq.includes(id) && routeSeq.includes(reqId);

                        return (
                          <g key={`${reqId}-${id}`}>
                            <path
                              d={d}
                              fill="none"
                              stroke="#050814"
                              strokeWidth="12"
                              strokeOpacity="0.65"
                              strokeLinecap="round"
                            />
                            <path
                              d={d}
                              fill="none"
                              stroke={
                                unlocked
                                  ? onCareerBranch
                                    ? '#64F4C3'
                                    : theme.palette.primary
                                  : '#475569'
                              }
                              strokeWidth={unlocked ? 6 : 3.5}
                              strokeOpacity={unlocked ? 0.34 : 0.3}
                              strokeLinecap="round"
                            />
                            <path
                              d={d}
                              fill="none"
                              stroke={
                                unlocked
                                  ? onCareerBranch
                                    ? '#64F4C3'
                                    : theme.palette.primary
                                  : '#64748B'
                              }
                              strokeWidth={unlocked ? 2.6 : 1.8}
                              strokeDasharray={unlocked ? '10 6' : '4 7'}
                              className={unlocked && animateAmbient ? 'sb-path-flow' : undefined}
                            />
                          </g>
                        );
                      });
                  })}
                </g>

                {/* Active Travel Path Highlight */}
                {activeTravelD && (
                  <g aria-hidden="true">
                    <path
                      d={activeTravelD}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="9"
                      strokeOpacity="0.28"
                      strokeLinecap="round"
                    />
                    <path
                      d={activeTravelD}
                      fill="none"
                      stroke="#FDE68A"
                      strokeWidth="3"
                      strokeDasharray="9 5"
                      strokeLinecap="round"
                      className={animateAmbient ? 'sb-path-flow' : undefined}
                    />
                  </g>
                )}

                {/* 48 Distinct Regional Landmarks */}
                {levelIds.map((id, idx) => {
                  const lvl = levelsById[id];
                  const lm = LEVEL_LANDMARKS[id];
                  if (!lvl || !lm) return null;

                  const missing = getMissingPrerequisites(id, user);
                  const locked = missing.length > 0;
                  const archetype = getQuestNodeArchetype(id, user);
                  const isSelected = selectedId === id;
                  const isCurrent = characterNodeId === id;
                  const onRoute = routeSeq.includes(id);
                  const isRecommended = recommendedInWorld === id && !isLevelCompleted(id, user);
                  const inProgress =
                    !isLevelCompleted(id, user) &&
                    (hasPassedQuiz(id, user) ||
                      hasCompletedPractice(id, user) ||
                      user.visitedLessons.includes(id) ||
                      Object.hasOwn(user.scores, id));

                  return (
                    <g
                      key={id}
                      transform={`translate(${lm.coords.x} ${lm.coords.y}) scale(${isSelected ? 1.07 : 1})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Level ${id}: ${lvl.title} at ${lm.landmarkName}, ${lvl.difficulty}, ${lvl.xp} XP, Boss ${lvl.boss.name}`}
                      onClick={() => {
                        if (didDragRef.current) return;
                        travelToLevel(id, characterNodeId === id && selectedId === id);
                      }}
                      onDoubleClick={() => {
                        if (didDragRef.current) return;
                        travelToLevel(id, true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          travelToLevel(id, characterNodeId === id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      {onRoute && !locked && (
                        <ellipse
                          cx="0"
                          cy="16"
                          rx="38"
                          ry="16"
                          fill="none"
                          stroke="#64F4C3"
                          strokeWidth="1.8"
                          strokeDasharray="5 4"
                          opacity="0.72"
                        />
                      )}

                      {isRecommended && !locked && (
                        <ellipse
                          cx="0"
                          cy="16"
                          rx="42"
                          ry="19"
                          fill="none"
                          stroke="#FBBF24"
                          strokeWidth="2.4"
                          className={animateAmbient ? 'sb-holo-pulse' : undefined}
                        />
                      )}

                      {isSelected && (
                        <ellipse
                          cx="0"
                          cy="16"
                          rx="46"
                          ry="22"
                          fill="none"
                          stroke="#F8FAFC"
                          strokeWidth="2.2"
                          strokeDasharray="6 4"
                        />
                      )}

                      <NodeMarker
                        archetype={archetype}
                        motif={lm.motif}
                        locked={locked}
                        accent={theme.palette.primary}
                        inProgress={inProgress}
                        isRecommended={isRecommended}
                      />

                      {/* Landmark & Level Pill-free Badge Above */}
                      <g transform="translate(0 -38)">
                        <rect
                          x="-36"
                          y="-10"
                          width="72"
                          height="18"
                          rx="6"
                          fill="#070C18"
                          fillOpacity="0.94"
                          stroke={
                            isRecommended
                              ? '#FBBF24'
                              : isCurrent
                              ? '#64F4C3'
                              : theme.palette.primary
                          }
                          strokeWidth={isRecommended || isCurrent ? 1.4 : 1}
                        />
                        <text
                          x="0"
                          y="2.5"
                          textAnchor="middle"
                          fill={isRecommended ? '#FBBF24' : '#F8FAFC'}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fontWeight="700"
                        >
                          #{idx + 1} {id}
                          {isRecommended ? ' ★' : ''}
                        </text>
                      </g>

                      {/* Landmark Nameplate Below */}
                      <g transform="translate(0 40)">
                        <rect
                          x="-78"
                          y="-11"
                          width="156"
                          height="31"
                          rx="7"
                          fill="#060A14"
                          fillOpacity="0.82"
                        />
                        <text
                          x="0"
                          y="2"
                          textAnchor="middle"
                          fill="#F8FAFC"
                          fontSize="11.5"
                          fontWeight="700"
                          fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
                        >
                          {lm.landmarkName}
                        </text>
                        <text
                          x="0"
                          y="15.5"
                          textAnchor="middle"
                          fill="#A8B3CF"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {lvl.difficulty} · {lvl.xp} XP · {lvl.boss.name}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Smoothly Travelling Explorer Character & NOVA Companion */}
                <MapExplorerSprite
                  user={user}
                  position={explorerPos}
                  movementState={movementState}
                  facingLeft={facingLeft}
                  scale={0.58}
                  accentColor={theme.palette.primary}
                  showNovaCompanion
                  lowPerformanceMode={lowPerformanceMode}
                  reducedMotion={reducedMotion}
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Selected Landmark Inspector & Resume Action Bar */}
        {selectedLevel && (
          <div className="sb-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono font-bold text-[#FBBF24]">{selectedLevel.id}</span>
                {selectedLandmark && (
                  <>
                    <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                    <span className="font-semibold text-[#64F4C3]">
                      {selectedLandmark.landmarkName}
                    </span>
                  </>
                )}
                <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                <span className="font-mono text-[#A8B3CF]">{selectedLevel.difficulty}</span>
                <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                <span className="font-mono text-[#64F4C3]">{selectedLevel.xp} XP</span>
                <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
                <span className="font-mono text-[#C084FC]">
                  Boss: {selectedLevel.boss.name}
                </span>
                {selectedCompleted ? (
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#64F4C3]">
                    · <CheckCircle2 className="h-3 w-3" /> Completed
                  </span>
                ) : selectedMissing.length > 0 ? (
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FBBF24]">
                    · <Lock className="h-3 w-3" /> Needs {selectedMissing.join(', ')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#22D3EE]">
                    · <Sparkles className="h-3 w-3" /> {selectedArchetype.replace('_', ' ')}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-[#F8FAFC]">{selectedLevel.title}</h2>
              <p className="m-0 text-xs text-[#A8B3CF]">{selectedLevel.objective}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="primary" size="sm" onClick={() => onOpenQuest(selectedLevel.id)}>
                <span>
                  {selectedMissing.length > 0
                    ? 'Preview Quest'
                    : user.lastSection[selectedLevel.id] && !selectedCompleted
                    ? `Resume ${selectedLevel.id}`
                    : 'Enter Quest'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onOpenArena(selectedLevel.id)}>
                <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Arena</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onOpenBoss(selectedLevel.id)}>
                <Swords className="h-3.5 w-3.5 text-[#C084FC]" />
                <span>Boss</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }
);
