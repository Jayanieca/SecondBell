import { memo, useId, useMemo } from 'react';
import { isLevelCompleted } from '../../data/loadCurriculum';
import {
  UNIVERSE_HEIGHT,
  UNIVERSE_WIDTH,
  WORLD_CONNECTIONS,
  WORLD_THEMES,
  type MapPoint,
  type WorldProgressSnapshot,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';

interface UniverseEnvironmentLayersProps {
  user: UserProfile;
  snapshots: WorldProgressSnapshot[];
  highlightRouteOnly: boolean;
  recommendedWorldIndex: number;
  activeTravelPath: MapPoint[];
  lowPerformanceMode?: boolean;
  reducedMotion?: boolean;
}

export const UniverseEnvironmentLayers = memo(function UniverseEnvironmentLayers({
  user,
  snapshots,
  highlightRouteOnly,
  recommendedWorldIndex,
  activeTravelPath,
  lowPerformanceMode = false,
  reducedMotion = false,
}: UniverseEnvironmentLayersProps) {
  const uid = useId().replace(/:/g, '');
  const animateAmbient = !lowPerformanceMode && !reducedMotion;

  const stars = useMemo(() => {
    let seed = 48271;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const count = lowPerformanceMode ? 55 : 135;
    return Array.from({ length: count }, (_, idx) => ({
      x: rand() * UNIVERSE_WIDTH,
      y: rand() * (UNIVERSE_HEIGHT * 0.78),
      r: 0.7 + rand() * 1.65,
      twinkle: animateAmbient && idx % 6 === 0,
      delay: `${(idx % 7) * 0.55}s`,
      color: idx % 11 === 0 ? '#7DD3FC' : idx % 17 === 0 ? '#C4B5FD' : '#F8FAFC',
    }));
  }, [lowPerformanceMode, animateAmbient]);

  const activeTravelD = useMemo(() => {
    if (activeTravelPath.length < 2) return '';
    return activeTravelPath
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }, [activeTravelPath]);

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#050814" />
          <stop offset="45%" stopColor="#0A1329" />
          <stop offset="100%" stopColor="#0D1934" />
        </linearGradient>

        <radialGradient id={`moon-${uid}`} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#64748B" />
        </radialGradient>

        <radialGradient id={`neb-forest-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`neb-mtn-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`neb-king-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`neb-city-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`neb-ai-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`neb-citadel-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`bay-water-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#082F49" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#0E7490" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#060A14" stopOpacity="0.85" />
        </linearGradient>

        <linearGradient id={`valley-mist-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0" />
          <stop offset="100%" stopColor="#1E293B" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Deep Midnight Universe Backdrop */}
      <rect width={UNIVERSE_WIDTH} height={UNIVERSE_HEIGHT} fill={`url(#sky-${uid})`} />

      {/* Distant Atmospheric Nebulas behind the 6 Regions */}
      <ellipse cx="380" cy="940" rx="410" ry="260" fill={`url(#neb-forest-${uid})`} />
      <ellipse cx="420" cy="340" rx="370" ry="250" fill={`url(#neb-mtn-${uid})`} />
      <ellipse cx="870" cy="670" rx="340" ry="230" fill={`url(#neb-king-${uid})`} />
      <ellipse cx="1550" cy="910" rx="400" ry="260" fill={`url(#neb-city-${uid})`} />
      <ellipse cx="1570" cy="345" rx="390" ry="255" fill={`url(#neb-ai-${uid})`} />
      <ellipse cx="1015" cy="235" rx="360" ry="220" fill={`url(#neb-citadel-${uid})`} />

      {/* Luminous Crescent Moon + Halo */}
      <g transform="translate(185, 130)">
        <circle cx="0" cy="0" r="88" fill="#7DD3FC" opacity="0.06" />
        <circle cx="0" cy="0" r="46" fill={`url(#moon-${uid})`} opacity="0.86" />
        <circle cx="16" cy="-10" r="39" fill="#070E20" />
      </g>

      {/* Distant Starfield */}
      <g>
        {stars.map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={s.color}
            className={s.twinkle ? 'sb-twinkle' : undefined}
            style={s.twinkle ? { animationDelay: s.delay } : { opacity: 0.48 }}
          />
        ))}
      </g>

      {/* Aurora Ribbons across Upper Sky */}
      <g className={animateAmbient ? 'sb-aurora-drift' : undefined} opacity="0.32">
        <path
          d="M 110 175 Q 520 55 980 140 T 1870 110"
          fill="none"
          stroke="#64F4C3"
          strokeWidth="22"
          strokeOpacity="0.1"
          strokeLinecap="round"
        />
        <path
          d="M 160 190 Q 560 75 1020 155 T 1850 130"
          fill="none"
          stroke="#8B5CF6"
          strokeWidth="10"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />
      </g>

      {/* Continuous Horizon & Geographic Biomes Uniting the Six Worlds */}
      {/* 1. Northwest Jagged Alpine Mountain Range (World 1) */}
      <g opacity="0.72">
        <path
          d="M 40 490 L 180 260 L 290 365 L 430 155 L 575 340 L 690 250 L 795 450 L 40 490 Z"
          fill="#111C38"
          stroke="#38BDF8"
          strokeWidth="1"
          strokeOpacity="0.22"
        />
        <path
          d="M 115 475 L 250 285 L 345 385 L 470 190 L 605 375 L 725 475 Z"
          fill="#16264A"
        />
        {/* Snow caps */}
        <path d="M 430 155 L 465 205 L 442 212 L 428 195 L 405 210 Z" fill="#E2E8F0" opacity="0.65" />
        <path d="M 180 260 L 204 295 L 185 302 L 165 292 Z" fill="#CBD5E1" opacity="0.52" />
      </g>

      {/* 2. Top-Centre Summit Terraced Plateau (World 5) */}
      <g opacity="0.78">
        <ellipse cx="1015" cy="295" rx="310" ry="74" fill="#172347" stroke="#FBBF24" strokeOpacity="0.2" strokeWidth="1.5" />
        <path
          d="M 760 285 Q 1015 340 1270 285 L 1220 355 Q 1015 395 810 355 Z"
          fill="#101A36"
        />
        {/* Radiant Zenith Halo behind Citadel */}
        <circle cx="1015" cy="210" r="145" fill="none" stroke="#FBBF24" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="8 10" />
      </g>

      {/* 3. Northeast Cosmic Dimensional Rift (World 4) */}
      <g opacity="0.7">
        <ellipse
          cx="1565"
          cy="345"
          rx="275"
          ry="135"
          fill="none"
          stroke="#C084FC"
          strokeOpacity="0.22"
          strokeWidth="1.6"
          strokeDasharray="10 8"
          transform="rotate(-11 1565 345)"
        />
        <ellipse
          cx="1565"
          cy="345"
          rx="215"
          ry="98"
          fill="none"
          stroke="#22D3EE"
          strokeOpacity="0.18"
          strokeWidth="1.4"
          transform="rotate(9 1565 345)"
        />
        {/* Floating shard silhouettes */}
        <path d="M 1835 245 L 1860 220 L 1872 252 Z" fill="#4C1D95" opacity="0.75" />
        <path d="M 1315 215 L 1335 196 L 1345 224 Z" fill="#312E81" opacity="0.75" />
      </g>

      {/* 4. Southwest Emerald Valley & River Delta (World 0) */}
      <g>
        <path
          d="M 0 880 Q 250 770 530 855 T 960 930 L 960 1300 L 0 1300 Z"
          fill="#091D24"
          opacity="0.78"
        />
        <path
          d="M 210 845 Q 360 895 410 980 T 520 1165"
          fill="none"
          stroke="#2DD4BF"
          strokeWidth="18"
          strokeOpacity="0.24"
          strokeLinecap="round"
        />
        <path
          d="M 210 845 Q 360 895 410 980 T 520 1165"
          fill="none"
          stroke="#64F4C3"
          strokeWidth="4"
          strokeOpacity="0.48"
          strokeDasharray={animateAmbient ? '12 10' : undefined}
          className={animateAmbient ? 'sb-path-flow' : undefined}
        />
      </g>

      {/* 5. Southeast Midnight Coastal Bay & Neon Reflections (World 3) */}
      <g>
        <path
          d="M 1050 930 Q 1340 840 1640 875 T 2000 840 L 2000 1300 L 1050 1300 Z"
          fill={`url(#bay-water-${uid})`}
        />
        {/* Subtle water reflection streaks */}
        <g opacity="0.32" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round">
          <line x1="1410" y1="1040" x2="1520" y2="1040" />
          <line x1="1465" y1="1065" x2="1625" y2="1065" stroke="#FB7185" />
          <line x1="1540" y1="1095" x2="1690" y2="1095" />
        </g>
      </g>

      {/* 6. Centre-Left Stone & Copper Citadel Shelf (World 2) */}
      <g opacity="0.7">
        <path
          d="M 650 735 Q 870 675 1090 735 L 1050 830 Q 870 865 690 830 Z"
          fill="#1B1622"
          stroke="#D97706"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />
      </g>

      {/* Soft Cloud Drift Layers */}
      <g
        className={animateAmbient ? 'sb-cloud-drift' : undefined}
        opacity={lowPerformanceMode ? 0.08 : 0.14}
      >
        <ellipse cx="480" cy="520" rx="190" ry="28" fill="#94A3B8" />
        <ellipse cx="1290" cy="465" rx="210" ry="30" fill="#BAE6FD" />
        <ellipse cx="970" cy="835" rx="230" ry="32" fill="#64748B" />
      </g>

      {/* Architectural Curved Bridges & Pathways Between All Six Worlds */}
      <g>
        {WORLD_CONNECTIONS.map((conn) => {
          const fromPt = WORLD_THEMES[conn.from]?.characterAnchor;
          const toPt = WORLD_THEMES[conn.to]?.characterAnchor;
          if (!fromPt || !toPt) return null;

          const pathD = `M ${fromPt.x} ${fromPt.y} Q ${conn.controlPoint.x} ${conn.controlPoint.y} ${toPt.x} ${toPt.y}`;
          const reqMet =
            conn.requiredIds.length === 0 ||
            conn.requiredIds.some((reqId) => isLevelCompleted(reqId, user));

          const fromRoute = snapshots[conn.from]?.isOnCareerRoute;
          const toRoute = snapshots[conn.to]?.isOnCareerRoute;
          const isRecommendedLeg =
            conn.to === recommendedWorldIndex || conn.from === recommendedWorldIndex;
          const dimmed = highlightRouteOnly && !(fromRoute && toRoute);

          const midX = 0.25 * fromPt.x + 0.5 * conn.controlPoint.x + 0.25 * toPt.x;
          const midY = 0.25 * fromPt.y + 0.5 * conn.controlPoint.y + 0.25 * toPt.y;

          const bridgeStroke =
            conn.bridgeType === 'golden'
              ? '#FBBF24'
              : conn.bridgeType === 'portal'
              ? '#C084FC'
              : conn.bridgeType === 'crystal'
              ? '#7DD3FC'
              : conn.bridgeType === 'neon'
              ? '#38BDF8'
              : conn.bridgeType === 'viaduct'
              ? '#F59E0B'
              : '#64F4C3';

          return (
            <g key={`${conn.from}-${conn.to}`} opacity={dimmed ? 0.18 : 1}>
              {/* Stone / Structural Deck Silhouette */}
              <path
                d={pathD}
                fill="none"
                stroke="#0F172A"
                strokeWidth={reqMet ? 15 : 10}
                strokeLinecap="round"
                strokeOpacity="0.88"
              />
              <path
                d={pathD}
                fill="none"
                stroke={reqMet ? bridgeStroke : '#475569'}
                strokeWidth={reqMet ? 8 : 5}
                strokeOpacity={reqMet ? (isRecommendedLeg ? 0.34 : 0.2) : 0.22}
                strokeLinecap="round"
              />
              {/* Animated Energy / Stepping Stones */}
              <path
                d={pathD}
                fill="none"
                stroke={reqMet ? bridgeStroke : '#64748B'}
                strokeWidth={reqMet ? 3 : 1.8}
                strokeDasharray={
                  conn.bridgeType === 'stone' || conn.bridgeType === 'viaduct'
                    ? '12 7'
                    : reqMet
                    ? '9 7'
                    : '4 8'
                }
                className={reqMet && animateAmbient ? 'sb-path-flow' : undefined}
              />

              {/* Mid-Bridge Waypoint / Gate */}
              <g transform={`translate(${midX} ${midY})`}>
                <circle
                  cx="0"
                  cy="0"
                  r={reqMet ? 8 : 6.5}
                  fill="#080D1A"
                  stroke={reqMet ? bridgeStroke : '#64748B'}
                  strokeWidth="2"
                />
                {reqMet ? (
                  <circle cx="0" cy="0" r="3" fill={bridgeStroke} />
                ) : (
                  <rect x="-2.5" y="-2.5" width="5" height="5" rx="1" fill="#94A3B8" />
                )}
              </g>
            </g>
          );
        })}
      </g>

      {/* Active Character Travel Path Highlight */}
      {activeTravelD && (
        <g>
          <path
            d={activeTravelD}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="10"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
          <path
            d={activeTravelD}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="3.5"
            strokeDasharray="10 6"
            strokeLinecap="round"
            className={animateAmbient ? 'sb-path-flow' : undefined}
          />
        </g>
      )}

      {/* Subtle Bottom Horizon Mist */}
      <rect
        x="0"
        y={UNIVERSE_HEIGHT - 120}
        width={UNIVERSE_WIDTH}
        height="120"
        fill={`url(#valley-mist-${uid})`}
      />
    </g>
  );
});
