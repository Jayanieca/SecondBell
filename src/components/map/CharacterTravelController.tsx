import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import type { MapPoint } from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from '../artwork/CharacterPortrait';

export type CharacterMovementState =
  | 'standing'
  | 'walking'
  | 'running'
  | 'entering_portal'
  | 'arriving'
  | 'celebrating';

interface ActiveTravelJob {
  polyline: MapPoint[];
  cumDist: number[];
  totalDist: number;
  durationMs: number;
  startTime: number;
  usePortalFinish: boolean;
  onArrive?: () => void;
}

function buildArcTable(polyline: MapPoint[]): { cumDist: number[]; totalDist: number } {
  const cumDist: number[] = [0];
  let total = 0;
  for (let i = 1; i < polyline.length; i++) {
    total += Math.hypot(polyline[i].x - polyline[i - 1].x, polyline[i].y - polyline[i - 1].y);
    cumDist.push(total);
  }
  return { cumDist, totalDist: total };
}

function samplePolylineAtDistance(
  polyline: MapPoint[],
  cumDist: number[],
  dist: number
): MapPoint {
  if (polyline.length === 0) return { x: 0, y: 0 };
  if (polyline.length === 1 || dist <= 0) return polyline[0];
  const lastIdx = polyline.length - 1;
  if (dist >= cumDist[lastIdx]) return polyline[lastIdx];

  for (let i = 1; i < polyline.length; i++) {
    if (cumDist[i] >= dist) {
      const segStart = cumDist[i - 1];
      const segLen = Math.max(0.0001, cumDist[i] - segStart);
      const localT = (dist - segStart) / segLen;
      return {
        x: polyline[i - 1].x + (polyline[i].x - polyline[i - 1].x) * localT,
        y: polyline[i - 1].y + (polyline[i].y - polyline[i - 1].y) * localT,
      };
    }
  }
  return polyline[lastIdx];
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface UseCharacterTravelOptions {
  initialPosition: MapPoint;
  instantTravel?: boolean;
  onPositionStep?: (pos: MapPoint) => void;
}

export function useCharacterTravel({
  initialPosition,
  instantTravel = false,
  onPositionStep,
}: UseCharacterTravelOptions) {
  const [position, setPosition] = useState<MapPoint>(initialPosition);
  const [movementState, setMovementState] = useState<CharacterMovementState>('standing');
  const [facingLeft, setFacingLeft] = useState(false);
  const [activePath, setActivePath] = useState<MapPoint[]>([]);
  const [isTravelling, setIsTravelling] = useState(false);

  const rafRef = useRef<number | null>(null);
  const arriveTimerRef = useRef<number | null>(null);
  const jobRef = useRef<ActiveTravelJob | null>(null);
  const posRef = useRef<MapPoint>(initialPosition);
  const onPositionStepRef = useRef(onPositionStep);
  onPositionStepRef.current = onPositionStep;

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (arriveTimerRef.current !== null) {
      window.clearTimeout(arriveTimerRef.current);
      arriveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const snapTo = useCallback(
    (pt: MapPoint, nextState: CharacterMovementState = 'standing') => {
      clearTimers();
      jobRef.current = null;
      posRef.current = pt;
      setPosition(pt);
      setActivePath([]);
      setIsTravelling(false);
      setMovementState(nextState);
    },
    [clearTimers]
  );

  const cancelTravel = useCallback(() => {
    clearTimers();
    jobRef.current = null;
    setActivePath([]);
    setIsTravelling(false);
    setMovementState('standing');
  }, [clearTimers]);

  const skipTravel = useCallback(() => {
    const active = jobRef.current;
    if (!active) return;
    clearTimers();
    const endPt = active.polyline[active.polyline.length - 1] ?? posRef.current;
    const cb = active.onArrive;
    jobRef.current = null;
    posRef.current = endPt;
    setPosition(endPt);
    setActivePath([]);
    setIsTravelling(false);
    setMovementState('arriving');
    onPositionStepRef.current?.(endPt);
    arriveTimerRef.current = window.setTimeout(() => {
      setMovementState('standing');
      cb?.();
    }, 90);
  }, [clearTimers]);

  const travelAlong = useCallback(
    (
      polyline: MapPoint[],
      options?: {
        durationMs?: number;
        usePortalFinish?: boolean;
        celebrateOnArrive?: boolean;
        onArrive?: () => void;
      }
    ) => {
      const cleanLine = polyline.length > 0 ? polyline : [posRef.current];
      const endPt = cleanLine[cleanLine.length - 1];
      const dxTotal = endPt.x - posRef.current.x;
      if (Math.abs(dxTotal) > 2) {
        setFacingLeft(dxTotal < 0);
      }

      const { cumDist, totalDist } = buildArcTable(cleanLine);

      if (instantTravel || totalDist < 8 || cleanLine.length < 2) {
        clearTimers();
        jobRef.current = null;
        posRef.current = endPt;
        setPosition(endPt);
        setActivePath([]);
        setIsTravelling(false);
        setMovementState(options?.celebrateOnArrive ? 'celebrating' : 'arriving');
        onPositionStepRef.current?.(endPt);
        arriveTimerRef.current = window.setTimeout(() => {
          setMovementState('standing');
          options?.onArrive?.();
        }, instantTravel ? 40 : 120);
        return;
      }

      clearTimers();
      const computedDuration =
        options?.durationMs ?? Math.min(2000, Math.max(680, Math.round(totalDist * 1.45)));

      const job: ActiveTravelJob = {
        polyline: cleanLine,
        cumDist,
        totalDist,
        durationMs: computedDuration,
        startTime: performance.now(),
        usePortalFinish: Boolean(options?.usePortalFinish),
        onArrive: options?.onArrive,
      };

      jobRef.current = job;
      setActivePath(cleanLine);
      setIsTravelling(true);
      setMovementState(totalDist > 460 ? 'running' : 'walking');

      const tick = (now: number) => {
        const currentJob = jobRef.current;
        if (!currentJob) return;

        const elapsed = now - currentJob.startTime;
        const rawT = Math.min(1, elapsed / Math.max(1, currentJob.durationMs));
        const easedT = easeInOutCubic(rawT);
        const nextPt = samplePolylineAtDistance(
          currentJob.polyline,
          currentJob.cumDist,
          easedT * currentJob.totalDist
        );

        const stepDx = nextPt.x - posRef.current.x;
        if (Math.abs(stepDx) > 0.25) {
          setFacingLeft(stepDx < 0);
        }

        posRef.current = nextPt;
        setPosition(nextPt);
        onPositionStepRef.current?.(nextPt);

        if (rawT < 1) {
          if (currentJob.usePortalFinish && rawT > 0.85) {
            setMovementState('entering_portal');
          } else {
            setMovementState(currentJob.totalDist > 460 ? 'running' : 'walking');
          }
          rafRef.current = requestAnimationFrame(tick);
        } else {
          const cb = currentJob.onArrive;
          jobRef.current = null;
          setIsTravelling(false);
          setActivePath([]);
          setMovementState(options?.celebrateOnArrive ? 'celebrating' : 'arriving');
          arriveTimerRef.current = window.setTimeout(() => {
            setMovementState('standing');
            cb?.();
          }, 260);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [clearTimers, instantTravel]
  );

  return {
    position,
    movementState,
    facingLeft,
    activePath,
    isTravelling,
    travelAlong,
    skipTravel,
    cancelTravel,
    snapTo,
    setMovementState,
  };
}

interface MapExplorerSpriteProps {
  user: UserProfile;
  position: MapPoint;
  movementState: CharacterMovementState;
  facingLeft?: boolean;
  scale?: number;
  accentColor?: string;
  showNovaCompanion?: boolean;
  lowPerformanceMode?: boolean;
  reducedMotion?: boolean;
}

export const MapExplorerSprite = memo(function MapExplorerSprite({
  user,
  position,
  movementState,
  facingLeft = false,
  scale = 0.68,
  accentColor = '#64F4C3',
  showNovaCompanion = true,
  lowPerformanceMode = false,
  reducedMotion = false,
}: MapExplorerSpriteProps) {
  const uid = useId().replace(/:/g, '');
  const isMoving =
    movementState === 'walking' ||
    movementState === 'running' ||
    movementState === 'entering_portal';

  const charAnim =
    movementState === 'walking' || movementState === 'running'
      ? 'walking'
      : movementState === 'celebrating'
      ? 'celebrating'
      : movementState === 'arriving'
      ? 'questComplete'
      : 'idle';

  return (
    <g
      transform={`translate(${position.x} ${position.y})`}
      pointerEvents="none"
      aria-hidden="true"
    >
      {/* Ground Aura & Footstep Ring */}
      <ellipse
        cx="0"
        cy="6"
        rx={28 * scale}
        ry={8 * scale}
        fill={accentColor}
        opacity={isMoving ? 0.45 : 0.3}
      />

      {!lowPerformanceMode && !reducedMotion && (isMoving || movementState === 'arriving') && (
        <ellipse
          cx="0"
          cy="6"
          rx={38 * scale}
          ry={12 * scale}
          fill="none"
          stroke={movementState === 'entering_portal' ? '#C084FC' : accentColor}
          strokeWidth="2"
          opacity="0.72"
          className="sb-selection-pulse"
        />
      )}

      {/* Portal Ripple Effect when arriving/entering portal */}
      {movementState === 'entering_portal' && (
        <g opacity="0.82">
          <circle
            cx="0"
            cy={-28 * scale}
            r={34 * scale}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.4"
            strokeDasharray="6 4"
          />
          <circle
            cx="0"
            cy={-28 * scale}
            r={22 * scale}
            fill="#8B5CF6"
            fillOpacity="0.22"
          />
        </g>
      )}

      {/* Explorer Character */}
      <g
        transform={`scale(${facingLeft ? -scale : scale}, ${scale}) translate(-50, -106)`}
        opacity={movementState === 'entering_portal' ? 0.78 : 1}
      >
        <PersonGraphic
          profile={user}
          animated={!reducedMotion}
          pose={isMoving ? 'threeQuarter' : 'front'}
          animationState={charAnim}
        />
      </g>

      {/* Compact NOVA Drone Companion hovering near shoulder */}
      {showNovaCompanion && (
        <g
          transform={`translate(${facingLeft ? 34 * scale : -36 * scale}, ${-74 * scale}) scale(${Math.max(0.5, scale * 0.85)})`}
          className={!reducedMotion && !lowPerformanceMode ? 'sb-drone-orbit' : undefined}
        >
          <defs>
            <linearGradient id={`nova-mini-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <circle cx="0" cy="0" r="14" fill="#080D1A" stroke={`url(#nova-mini-${uid})`} strokeWidth="2" />
          <circle cx="0" cy="0" r="9.5" fill="#0F172A" />
          <rect x="-7" y="-3.5" width="14" height="6.5" rx="3.2" fill="#22D3EE" fillOpacity="0.24" />
          <circle cx="-3" cy="-0.5" r="1.4" fill="#64F4C3" />
          <circle cx="3" cy="-0.5" r="1.4" fill="#64F4C3" />
          <line x1="0" y1="-10" x2="0" y2="-15" stroke="#22D3EE" strokeWidth="1.5" />
          <circle cx="0" cy="-16" r="1.7" fill="#64F4C3" />
        </g>
      )}
    </g>
  );
});
