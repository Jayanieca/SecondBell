import { memo } from 'react';
import { WORLD_THEMES, type WorldStateKind } from '../../data/worldMetadata';

interface IslandProps {
  worldIndex: number;
  state: WorldStateKind;
  selected: boolean;
  onCareerRoute: boolean;
  isRecommended?: boolean;
  isOptionalForCareer?: boolean;
  lowPerformanceMode?: boolean;
  reducedMotion?: boolean;
}

function IslandBase({
  worldIndex,
  hasWaterfall = false,
  waterColor = '#22D3EE',
  animateAmbient = true,
}: {
  worldIndex: number;
  hasWaterfall?: boolean;
  waterColor?: string;
  animateAmbient?: boolean;
}) {
  const { palette } = WORLD_THEMES[worldIndex];
  return (
    <g>
      <ellipse cx="0" cy="120" rx="108" ry="24" fill={palette.glow} opacity="0.26" />

      {/* Layered Floating Rock Facets */}
      <path d="M-136 -4 L-96 42 L-46 92 L-88 46 Z" fill={palette.cliffDeep} />
      <path d="M-96 42 L0 68 L-14 118 L-46 92 Z" fill={palette.cliffSide} />
      <path d="M0 68 L96 42 L54 94 L-14 118 Z" fill={palette.cliffDeep} />
      <path d="M96 42 L136 -4 L88 50 L54 94 Z" fill={palette.cliffSide} />

      {/* Core Energy Crystal Beneath Region */}
      <path d="M-18 98 L0 132 L18 98 L0 86 Z" fill={palette.primary} opacity="0.9" />

      {/* Hovering Satellite Rocks */}
      <g className={animateAmbient ? 'sb-float-mid' : undefined}>
        <path d="M-150 28 L-134 18 L-122 30 L-136 44 Z" fill={palette.cliffSide} />
        <path d="M124 22 L144 12 L152 26 L136 38 Z" fill={palette.cliffDeep} />
      </g>

      {/* Main 2.5D Isometric Top Deck */}
      <path
        d="M-138 -6 L0 -74 L138 -6 L100 38 L0 66 L-100 38 Z"
        fill={palette.deckMid}
        stroke={palette.primary}
        strokeWidth="1.8"
        strokeOpacity="0.48"
      />
      <path
        d="M-122 -8 L0 -64 L122 -8 L88 28 L0 52 L-88 28 Z"
        fill={palette.deckTop}
      />

      {hasWaterfall && (
        <g>
          <path
            d="M44 26 Q58 30 62 44 L62 110 L46 114 L46 46 Q42 33 34 29 Z"
            fill={waterColor}
            opacity="0.72"
          />
          <path
            d="M50 35 V108 M57 39 V106"
            stroke="#F8FAFC"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            className={animateAmbient ? 'sb-waterfall-flow' : undefined}
            opacity="0.85"
          />
          <ellipse cx="54" cy="112" rx="20" ry="6" fill="#F8FAFC" opacity="0.34" />
        </g>
      )}
    </g>
  );
}

function TreePine({
  x,
  y,
  scale = 1,
  fill = '#0F766E',
  top = '#64F4C3',
}: {
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  top?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-2.5" y="-10" width="5" height="12" fill="#5C3A21" />
      <path d="M-16 -8 L0 -34 L16 -8 Z" fill={fill} />
      <path d="M-13 -19 L0 -44 L13 -19 Z" fill="#10B981" />
      <path d="M-9 -30 L0 -52 L9 -30 Z" fill={top} />
    </g>
  );
}

function World0ProgrammingForest({ animateAmbient }: { animateAmbient: boolean }) {
  return (
    <g>
      <IslandBase worldIndex={0} hasWaterfall waterColor="#2DD4BF" animateAmbient={animateAmbient} />
      <path
        d="M-54 -24 Q-6 -6 26 12 Q45 22 52 38"
        fill="none"
        stroke="#2DD4BF"
        strokeWidth="10"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path d="M-14 -18 L12 -6 L4 8 L-22 -4 Z" fill="#854D0E" stroke="#FDE68A" strokeWidth="1" />
      <path d="M-18 -11 L8 1" stroke="#A16207" strokeWidth="2.5" />

      {/* Entrance Portal Arch */}
      <g transform="translate(-72 -8)">
        <path d="M-16 10 V-22 A16 16 0 0 1 16 -22 V10" fill="none" stroke="#0F766E" strokeWidth="6.5" />
        <ellipse cx="0" cy="-14" rx="10" ry="17" fill="#64F4C3" opacity="0.58" />
        <ellipse cx="0" cy="-14" rx="5" ry="11" fill="#F8FAFC" opacity="0.68" />
      </g>

      {/* Cozy Learning Cabin + Lantern */}
      <g transform="translate(32 -20)">
        <rect x="-20" y="-18" width="40" height="24" rx="2" fill="#78350F" />
        <path d="M-24 -16 L0 -35 L24 -16 Z" fill="#0F766E" stroke="#64F4C3" strokeWidth="1.2" />
        <rect x="-11" y="-11" width="9" height="9" rx="1" fill="#FDE68A" />
        <rect x="4" y="-9" width="8" height="15" rx="1" fill="#451A03" />
      </g>

      <TreePine x={-38} y={-28} scale={1.15} />
      <TreePine x={-6} y={-38} scale={1.32} />
      <TreePine x={74} y={-6} scale={1.0} />
      <TreePine x={-84} y={14} scale={0.95} />

      <g>
        <circle cx="-54" cy="20" r="5" fill="#64F4C3" />
        <rect x="-55.5" y="20" width="3" height="6" fill="#CCFBF1" />
        <circle cx="-42" cy="26" r="3.5" fill="#22D3EE" />
        <circle cx="72" cy="16" r="4.5" fill="#64F4C3" />
      </g>

      <g
        className={animateAmbient ? 'sb-float-slow' : undefined}
        fill="#64F4C3"
        fontFamily="monospace"
        fontSize="12"
        fontWeight="700"
      >
        <text x="-52" y="-54">{`{ }`}</text>
        <text x="54" y="-50">{`fn()`}</text>
      </g>
    </g>
  );
}

function World1DSAMountains({ animateAmbient }: { animateAmbient: boolean }) {
  return (
    <g>
      <IslandBase worldIndex={1} hasWaterfall waterColor="#7DD3FC" animateAmbient={animateAmbient} />
      <g>
        <path d="M-88 8 L-42 -64 L10 8 Z" fill="#1E3A8A" />
        <path d="M-42 -64 L-23 -36 L-37 -30 L-46 -39 L-60 -32 Z" fill="#F8FAFC" />
        <path d="M-28 14 L22 -84 L74 14 Z" fill="#1D4ED8" />
        <path d="M22 -84 L45 -40 L30 -34 L20 -46 L6 -37 Z" fill="#E2E8F0" />
        <path d="M22 -84 L74 14 L22 14 Z" fill="#0F172A" opacity="0.35" />
      </g>

      {/* Rope / Crystal Bridge */}
      <path d="M-50 10 Q-4 28 44 8" fill="none" stroke="#BAE6FD" strokeWidth="2.6" />
      <path d="M-50 15 Q-4 33 44 13" fill="none" stroke="#94A3B8" strokeWidth="4" strokeDasharray="4 2" />

      {/* Crystal Spires */}
      <g>
        <path d="M-88 10 L-80 -18 L-70 10 Z" fill="#38BDF8" />
        <path d="M-76 14 L-66 -9 L-58 14 Z" fill="#BAE6FD" />
        <path d="M68 8 L78 -24 L86 8 Z" fill="#38BDF8" />
        <path d="M78 14 L88 -7 L96 14 Z" fill="#7DD3FC" />
      </g>

      <rect x="-14" y="-14" width="14" height="28" rx="2" fill="#334155" stroke="#7DD3FC" strokeWidth="1.4" />
      <circle cx="-7" cy="-3" r="3" fill="#7DD3FC" />

      {/* Floating Graph Constellation */}
      <g className={animateAmbient ? 'sb-float-slow' : undefined} stroke="#7DD3FC" strokeWidth="1.8">
        <line x1="-26" y1="-96" x2="22" y2="-110" />
        <line x1="22" y1="-110" x2="58" y2="-92" />
        <line x1="22" y1="-110" x2="22" y2="-88" />
        <circle cx="-26" cy="-96" r="4" fill="#E0F2FE" />
        <circle cx="22" cy="-110" r="4.5" fill="#38BDF8" />
        <circle cx="58" cy="-92" r="4" fill="#E0F2FE" />
      </g>
    </g>
  );
}

function World2CoreSystemsKingdom({ animateAmbient }: { animateAmbient: boolean }) {
  return (
    <g>
      <IslandBase worldIndex={2} animateAmbient={animateAmbient} />
      <path d="M-74 8 H-28 L-12 20 H46" fill="none" stroke="#FBBF24" strokeWidth="2.4" opacity="0.68" />
      <circle cx="-74" cy="8" r="3" fill="#FBBF24" />
      <circle cx="46" cy="20" r="3" fill="#FBBF24" />

      {/* Stone & Brass Keep */}
      <rect x="-56" y="-40" width="76" height="46" rx="2" fill="#451A03" stroke="#D97706" strokeWidth="1.6" />
      <rect x="-66" y="-56" width="20" height="62" fill="#78350F" />
      <path d="M-68 -56 L-56 -74 L-44 -56 Z" fill="#F59E0B" />
      <rect x="8" y="-50" width="20" height="56" fill="#78350F" />
      <path d="M6 -50 L18 -68 L30 -50 Z" fill="#F59E0B" />

      {/* Clock Tower + Gear */}
      <rect x="-28" y="-82" width="28" height="84" fill="#92400E" stroke="#FBBF24" strokeWidth="1.4" />
      <path d="M-32 -82 L-14 -102 L4 -82 Z" fill="#FBBF24" />
      <g transform="translate(-14 -56)">
        <circle cx="0" cy="0" r="10.5" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2.2" />
        <g className={animateAmbient ? 'sb-gear-spin' : undefined} stroke="#FBBF24" strokeWidth="2.2">
          <line x1="-12" y1="0" x2="12" y2="0" />
          <line x1="0" y1="-12" x2="0" y2="12" />
        </g>
      </g>

      {/* Database Vault Towers */}
      <g transform="translate(56 -16)">
        <ellipse cx="0" cy="-18" rx="16" ry="6" fill="#FBBF24" />
        <rect x="-16" y="-18" width="32" height="28" fill="#B45309" />
        <ellipse cx="0" cy="10" rx="16" ry="6" fill="#78350F" />
        <path d="M-16 -9 Q0 -3 16 -9 M-16 0 Q0 6 16 0" fill="none" stroke="#FDE68A" strokeWidth="1.6" />
      </g>

      <path d="M-30 68 V50 A12 12 0 0 1 -6 50 V68 Z" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.6" />
      <line x1="-24" y1="54" x2="-12" y2="54" stroke="#FBBF24" strokeWidth="2" />
      <line x1="-24" y1="60" x2="-12" y2="60" stroke="#22D3EE" strokeWidth="2" />
    </g>
  );
}

function World3SoftwareBuilderCity({ animateAmbient }: { animateAmbient: boolean }) {
  return (
    <g>
      <IslandBase worldIndex={3} animateAmbient={animateAmbient} />
      <g>
        <rect x="-72" y="-50" width="28" height="58" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.6" />
        <rect x="-65" y="-41" width="6" height="7" fill="#38BDF8" />
        <rect x="-54" y="-41" width="6" height="7" fill="#FB7185" />
        <rect x="-65" y="-28" width="6" height="7" fill="#38BDF8" />
        <rect x="-54" y="-28" width="6" height="7" fill="#38BDF8" />

        <rect x="-28" y="-86" width="34" height="92" rx="2" fill="#1E293B" stroke="#FB7185" strokeWidth="1.8" />
        <line x1="-11" y1="-86" x2="-11" y2="-108" stroke="#FB7185" strokeWidth="2.2" />
        <circle cx="-11" cy="-109" r="3.5" fill="#FB7185" />
        <rect x="-21" y="-74" width="20" height="4.5" fill="#38BDF8" />
        <rect x="-21" y="-62" width="20" height="4.5" fill="#FB7185" />
        <rect x="-21" y="-50" width="20" height="4.5" fill="#38BDF8" />

        <rect x="24" y="-62" width="30" height="70" rx="2" fill="#0F172A" stroke="#60A5FA" strokeWidth="1.6" />
        <rect x="31" y="-51" width="16" height="6" fill="#64F4C3" />
        <rect x="31" y="-37" width="16" height="6" fill="#38BDF8" />
      </g>

      <path d="M-44 -26 H24" stroke="#38BDF8" strokeWidth="4.5" />
      <path
        d="M-44 -26 H24"
        stroke="#F8FAFC"
        strokeWidth="2.2"
        strokeDasharray="4 6"
        className={animateAmbient ? 'sb-path-flow' : undefined}
      />

      <g className={animateAmbient ? 'sb-float-slow' : undefined} transform="translate(66 -38)">
        <rect x="-18" y="-14" width="36" height="22" rx="4" fill="#172554" stroke="#FB7185" strokeWidth="1.6" />
        <text x="-11" y="1" fill="#F8FAFC" fontFamily="monospace" fontSize="10" fontWeight="700">{`<UI/>`}</text>
      </g>

      <path d="M-28 16 A16 12 0 0 1 4 16 Z" fill="#38BDF8" opacity="0.65" stroke="#BAE6FD" strokeWidth="1.4" />
    </g>
  );
}

function World4AIDimension({ animateAmbient }: { animateAmbient: boolean }) {
  return (
    <g>
      <IslandBase worldIndex={4} animateAmbient={animateAmbient} />
      <g transform="translate(-52 -62)">
        <circle cx="0" cy="0" r="16" fill="#8B5CF6" stroke="#E9D5FF" strokeWidth="1.6" />
        <ellipse cx="0" cy="0" rx="28" ry="8" fill="none" stroke="#22D3EE" strokeWidth="2.2" transform="rotate(-18)" />
      </g>

      <g className={animateAmbient ? 'sb-float-mid' : undefined} transform="translate(0 -42)">
        <path d="M0 -34 L23 -7 L0 26 L-23 -7 Z" fill="#A855F7" stroke="#22D3EE" strokeWidth="2" />
        <path d="M0 -34 L23 -7 L0 0 Z" fill="#E9D5FF" opacity="0.58" />
      </g>

      <g stroke="#22D3EE" strokeWidth="1.8" opacity="0.92">
        <line x1="-62" y1="0" x2="-20" y2="-20" />
        <line x1="-20" y1="-20" x2="26" y2="-18" />
        <line x1="26" y1="-18" x2="66" y2="2" />
        <line x1="-62" y1="0" x2="0" y2="18" />
        <line x1="0" y1="18" x2="66" y2="2" />
        <circle cx="-62" cy="0" r="5" fill="#22D3EE" />
        <circle cx="-20" cy="-20" r="5" fill="#C084FC" />
        <circle cx="26" cy="-18" r="5" fill="#22D3EE" />
        <circle cx="66" cy="2" r="5" fill="#C084FC" />
        <circle cx="0" cy="18" r="5" fill="#F8FAFC" />
      </g>

      <ellipse cx="52" cy="-64" rx="20" ry="7" fill="none" stroke="#C084FC" strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx="52" cy="-64" r="5.5" fill="#22D3EE" />
    </g>
  );
}

function World5InternshipCitadel({ animateAmbient }: { animateAmbient: boolean }) {
  const spireX = [-86, -64, -44, 44, 64, 86];
  return (
    <g>
      <IslandBase worldIndex={5} hasWaterfall waterColor="#60A5FA" animateAmbient={animateAmbient} />

      {/* Six Career Spires Along Citadel Ridge */}
      {spireX.map((sx, i) => (
        <g key={sx} transform={`translate(${sx} ${i === 1 || i === 4 ? -6 : 2})`}>
          <rect x="-7" y="-42" width="14" height="46" fill="#1E3A8A" stroke="#FBBF24" strokeWidth="1.2" />
          <path d="M-9 -42 L0 -58 L9 -42 Z" fill="#FBBF24" />
          <circle cx="0" cy="-62" r="2.6" fill="#FEF08A" />
        </g>
      ))}

      {/* Central Golden Summit Citadel & Trophy Dome */}
      <rect x="-38" y="-62" width="76" height="68" rx="3" fill="#172554" stroke="#FBBF24" strokeWidth="2" />
      <path d="M-28 -62 A28 24 0 0 1 28 -62 Z" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="1.5" />
      <line x1="0" y1="-86" x2="0" y2="-106" stroke="#F8FAFC" strokeWidth="2.4" />
      <path d="M0 -106 L21 -99 L0 -92 Z" fill="#FBBF24" className={animateAmbient ? 'sb-banner-wave' : undefined} />

      {/* Grand Entrance Gate */}
      <path d="M-14 6 V-22 A14 14 0 0 1 14 -22 V6 Z" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2.2" />

      {/* Final Capstone Arena Ring */}
      <ellipse cx="0" cy="24" rx="38" ry="10" fill="none" stroke="#F8FAFC" strokeWidth="2.2" />

      <g className={animateAmbient ? 'sb-float-slow' : undefined}>
        <circle cx="-54" cy="-86" r="5" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="1.2" />
        <circle cx="54" cy="-86" r="5" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="1.2" />
      </g>
    </g>
  );
}

const ISLAND_ART = [
  World0ProgrammingForest,
  World1DSAMountains,
  World2CoreSystemsKingdom,
  World3SoftwareBuilderCity,
  World4AIDimension,
  World5InternshipCitadel,
];

export const IsometricWorldIsland = memo(function IsometricWorldIsland({
  worldIndex,
  state,
  selected,
  onCareerRoute,
  isRecommended = false,
  isOptionalForCareer = false,
  lowPerformanceMode = false,
  reducedMotion = false,
}: IslandProps) {
  const { palette } = WORLD_THEMES[worldIndex] ?? WORLD_THEMES[0];
  const ArtComponent = ISLAND_ART[worldIndex] ?? World0ProgrammingForest;
  const isLocked = state === 'locked';
  const isCompleted = state === 'completed';
  const animateAmbient = !lowPerformanceMode && !reducedMotion;

  return (
    <g>
      {/* Active Career Route Outer Ring */}
      {onCareerRoute && !isLocked && (
        <ellipse
          cx="0"
          cy="16"
          rx="164"
          ry="84"
          fill="none"
          stroke="#64F4C3"
          strokeWidth="2.2"
          strokeDasharray="9 6"
          opacity="0.72"
        />
      )}

      {/* Optional Track Dashed Halo */}
      {isOptionalForCareer && !onCareerRoute && !isLocked && (
        <ellipse
          cx="0"
          cy="16"
          rx="158"
          ry="80"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.6"
          strokeDasharray="4 7"
          opacity="0.45"
        />
      )}

      {/* Recommended Next Destination Beacon */}
      {isRecommended && !isLocked && (
        <g>
          <ellipse
            cx="0"
            cy="16"
            rx="174"
            ry="90"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.8"
            opacity="0.88"
            className={animateAmbient ? 'sb-holo-pulse' : undefined}
          />
          <g transform="translate(0 -128)">
            <rect
              x="-58"
              y="-12"
              width="116"
              height="22"
              rx="11"
              fill="#080D1A"
              stroke="#FBBF24"
              strokeWidth="1.6"
            />
            <text
              x="0"
              y="3"
              textAnchor="middle"
              fill="#FBBF24"
              fontFamily="monospace"
              fontSize="10"
              fontWeight="700"
            >
              RECOMMENDED NEXT
            </text>
          </g>
        </g>
      )}

      {/* Selected Focus Reticle */}
      {selected && (
        <ellipse
          cx="0"
          cy="16"
          rx="180"
          ry="94"
          fill="none"
          stroke={palette.primary}
          strokeWidth="3.2"
          opacity="0.96"
        />
      )}

      {state === 'available' && (
        <ellipse cx="0" cy="16" rx="152" ry="78" fill={palette.glow} opacity="0.16" />
      )}

      {/* Main Illustrated World Island */}
      <g style={isLocked ? { filter: 'saturate(0.32) brightness(0.72)' } : undefined}>
        <ArtComponent animateAmbient={animateAmbient} />
      </g>

      {/* Locked Mist & Padlock Crest */}
      {isLocked && (
        <g>
          <ellipse
            cx="-28"
            cy="10"
            rx="84"
            ry="22"
            fill="#94A3B8"
            opacity="0.24"
            className={animateAmbient ? 'sb-cloud-drift' : undefined}
          />
          <ellipse
            cx="30"
            cy="26"
            rx="78"
            ry="20"
            fill="#CBD5E1"
            opacity="0.2"
            className={animateAmbient ? 'sb-cloud-drift' : undefined}
          />
          <g transform="translate(102 -64)">
            <circle cx="0" cy="0" r="18" fill="#080D1A" stroke="#FBBF24" strokeWidth="2.2" />
            <path d="M-5.5 -2 V-6 A5.5 5.5 0 0 1 5.5 -6 V-2" fill="none" stroke="#FBBF24" strokeWidth="2.2" />
            <rect x="-7.5" y="-2" width="15" height="11" rx="2.5" fill="#FBBF24" />
          </g>
        </g>
      )}

      {/* Golden Victory Banner when Completed */}
      {isCompleted && (
        <g transform="translate(100 -64)">
          <circle cx="0" cy="0" r="19" fill="#080D1A" stroke="#FBBF24" strokeWidth="2.6" />
          <path d="M-5 9 V-11 L9 -5.5 L-5 0" fill="#FBBF24" stroke="#FBBF24" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
});
