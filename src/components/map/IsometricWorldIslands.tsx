import { WORLD_THEMES, type WorldStateKind } from '../../data/worldMetadata';

interface IslandProps {
  worldIndex: number;
  state: WorldStateKind;
  selected: boolean;
  onCareerRoute: boolean;
}

function IslandBase({
  worldIndex,
  hasWaterfall = false,
  waterColor = '#22D3EE',
}: {
  worldIndex: number;
  hasWaterfall?: boolean;
  waterColor?: string;
}) {
  const { palette } = WORLD_THEMES[worldIndex];
  return (
    <g>
      {/* Ambient island shadow/glow underneath */}
      <ellipse cx="0" cy="108" rx="84" ry="18" fill={palette.glow} opacity="0.28" />

      {/* Floating rock facets (underside) */}
      <path d="M-116 -4 L-84 32 L-40 76 L-76 38 Z" fill={palette.cliffDeep} />
      <path d="M-84 32 L0 56 L-12 102 L-40 76 Z" fill={palette.cliffSide} />
      <path d="M0 56 L84 32 L46 78 L-12 102 Z" fill={palette.cliffDeep} />
      <path d="M84 32 L116 -4 L76 42 L46 78 Z" fill={palette.cliffSide} />

      {/* Glowing core crystal beneath the island */}
      <path d="M-16 88 L0 116 L16 88 L0 78 Z" fill={palette.primary} opacity="0.88" />

      {/* Small hovering satellite rocks */}
      <g className="sb-float-mid">
        <path d="M-128 24 L-114 16 L-104 26 L-116 38 Z" fill={palette.cliffSide} />
        <path d="M108 18 L124 10 L132 22 L118 32 Z" fill={palette.cliffDeep} />
      </g>

      {/* Main 2.5D Isometric Top Deck */}
      <path
        d="M-118 -6 L0 -64 L118 -6 L86 32 L0 56 L-86 32 Z"
        fill={palette.deckMid}
        stroke={palette.primary}
        strokeWidth="1.6"
        strokeOpacity="0.45"
      />
      <path
        d="M-104 -8 L0 -56 L104 -8 L78 24 L0 44 L-78 24 Z"
        fill={palette.deckTop}
      />

      {/* Animated Waterfall spilling off front-right edge */}
      {hasWaterfall && (
        <g>
          <path d="M36 22 Q48 26 52 38 L52 94 L38 98 L38 40 Q35 29 28 25 Z" fill={waterColor} opacity="0.72" />
          <path
            d="M42 30 V94 M48 34 V92"
            stroke="#F8FAFC"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="sb-waterfall-flow"
            opacity="0.85"
          />
          <ellipse cx="45" cy="96" rx="16" ry="5" fill="#F8FAFC" opacity="0.35" />
        </g>
      )}
    </g>
  );
}

function TreePine({ x, y, scale = 1, fill = '#0F766E', top = '#64F4C3' }: { x: number; y: number; scale?: number; fill?: string; top?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-2.5" y="-10" width="5" height="12" fill="#5C3A21" />
      <path d="M-15 -8 L0 -32 L15 -8 Z" fill={fill} />
      <path d="M-12 -18 L0 -42 L12 -18 Z" fill="#10B981" />
      <path d="M-8 -28 L0 -49 L8 -28 Z" fill={top} />
    </g>
  );
}

function World0ProgrammingForest() {
  return (
    <g>
      <IslandBase worldIndex={0} hasWaterfall waterColor="#2DD4BF" />
      {/* Glowing forest creek */}
      <path d="M-46 -22 Q-4 -6 22 10 Q38 18 44 32" fill="none" stroke="#2DD4BF" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
      {/* Wooden bridge over the creek */}
      <path d="M-12 -16 L10 -6 L2 6 L-20 -4 Z" fill="#854D0E" stroke="#FDE68A" strokeWidth="1" />
      <path d="M-16 -10 L6 0" stroke="#A16207" strokeWidth="2.5" />

      {/* Entrance Portal Arch */}
      <g transform="translate(-62 -8)">
        <path d="M-14 8 V-20 A14 14 0 0 1 14 -20 V8" fill="none" stroke="#0F766E" strokeWidth="6" />
        <ellipse cx="0" cy="-12" rx="9" ry="15" fill="#64F4C3" opacity="0.55" />
        <ellipse cx="0" cy="-12" rx="5" ry="10" fill="#F8FAFC" opacity="0.65" />
      </g>

      {/* Cozy learning cabin */}
      <g transform="translate(26 -18)">
        <rect x="-18" y="-16" width="36" height="22" rx="2" fill="#78350F" />
        <path d="M-22 -14 L0 -31 L22 -14 Z" fill="#0F766E" stroke="#64F4C3" strokeWidth="1" />
        <rect x="-10" y="-10" width="8" height="8" rx="1" fill="#FDE68A" />
        <rect x="3" y="-8" width="7" height="14" rx="1" fill="#451A03" />
      </g>

      {/* Tall magical trees */}
      <TreePine x={-32} y={-24} scale={1.1} />
      <TreePine x={-4} y={-34} scale={1.25} />
      <TreePine x={64} y={-6} scale={0.95} />
      <TreePine x={-72} y={12} scale={0.9} />

      {/* Glowing mushrooms */}
      <g>
        <circle cx="-48" cy="18" r="4.5" fill="#64F4C3" />
        <rect x="-49.5" y="18" width="3" height="5" fill="#CCFBF1" />
        <circle cx="-38" cy="23" r="3.2" fill="#22D3EE" />
        <circle cx="62" cy="14" r="4" fill="#64F4C3" />
      </g>

      {/* Floating code symbols */}
      <g className="sb-float-slow" fill="#64F4C3" fontFamily="monospace" fontSize="11" fontWeight="700">
        <text x="-44" y="-48">{`{ }`}</text>
        <text x="48" y="-44">{`fn()`}</text>
      </g>
    </g>
  );
}

function World1DSAMountains() {
  return (
    <g>
      <IslandBase worldIndex={1} hasWaterfall waterColor="#7DD3FC" />

      {/* Snowy mountain peaks */}
      <g>
        <path d="M-76 6 L-36 -56 L8 6 Z" fill="#1E3A8A" />
        <path d="M-36 -56 L-20 -31 L-32 -26 L-40 -34 L-52 -28 Z" fill="#F8FAFC" />
        <path d="M-24 12 L18 -72 L64 12 Z" fill="#1D4ED8" />
        <path d="M18 -72 L38 -34 L25 -29 L16 -40 L4 -32 Z" fill="#E2E8F0" />
        <path d="M18 -72 L64 12 L18 12 Z" fill="#0F172A" opacity="0.35" />
      </g>

      {/* Suspended bridge */}
      <path d="M-44 8 Q-4 24 38 6" fill="none" stroke="#BAE6FD" strokeWidth="2.4" />
      <path d="M-44 13 Q-4 29 38 11" fill="none" stroke="#94A3B8" strokeWidth="3.5" strokeDasharray="4 2" />

      {/* Crystal formations */}
      <g>
        <path d="M-76 8 L-70 -16 L-62 8 Z" fill="#38BDF8" />
        <path d="M-66 12 L-58 -8 L-52 12 Z" fill="#BAE6FD" />
        <path d="M58 6 L66 -20 L74 6 Z" fill="#38BDF8" />
        <path d="M68 12 L76 -6 L82 12 Z" fill="#7DD3FC" />
      </g>

      {/* Ancient puzzle obelisk */}
      <rect x="-12" y="-12" width="12" height="24" rx="2" fill="#334155" stroke="#7DD3FC" strokeWidth="1.2" />
      <circle cx="-6" cy="-2" r="2.5" fill="#7DD3FC" />

      {/* Floating graph constellation above summit */}
      <g className="sb-float-slow" stroke="#7DD3FC" strokeWidth="1.6">
        <line x1="-22" y1="-84" x2="18" y2="-96" />
        <line x1="18" y1="-96" x2="50" y2="-80" />
        <line x1="18" y1="-96" x2="18" y2="-78" />
        <circle cx="-22" cy="-84" r="3.5" fill="#E0F2FE" />
        <circle cx="18" cy="-96" r="4" fill="#38BDF8" />
        <circle cx="50" cy="-80" r="3.5" fill="#E0F2FE" />
      </g>
    </g>
  );
}

function World2CoreSystemsKingdom() {
  return (
    <g>
      <IslandBase worldIndex={2} />

      {/* Circuit floor traces */}
      <path d="M-64 6 H-24 L-10 18 H40" fill="none" stroke="#FBBF24" strokeWidth="2" opacity="0.65" />
      <circle cx="-64" cy="6" r="2.5" fill="#FBBF24" />
      <circle cx="40" cy="18" r="2.5" fill="#FBBF24" />

      {/* Stone Castle Keep & Turrets */}
      <rect x="-48" y="-34" width="66" height="40" rx="2" fill="#451A03" stroke="#D97706" strokeWidth="1.5" />
      <rect x="-56" y="-48" width="18" height="54" fill="#78350F" />
      <path d="M-58 -48 L-47 -64 L-36 -48 Z" fill="#F59E0B" />
      <rect x="6" y="-44" width="18" height="50" fill="#78350F" />
      <path d="M4 -44 L15 -60 L26 -44 Z" fill="#F59E0B" />

      {/* Clock Tower with rotating gear */}
      <rect x="-24" y="-70" width="24" height="72" fill="#92400E" stroke="#FBBF24" strokeWidth="1.2" />
      <path d="M-27 -70 L-12 -88 L3 -70 Z" fill="#FBBF24" />
      <g transform="translate(-12 -48)">
        <circle cx="0" cy="0" r="9" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2" />
        <g className="sb-gear-spin" stroke="#FBBF24" strokeWidth="2">
          <line x1="-11" y1="0" x2="11" y2="0" />
          <line x1="0" y1="-11" x2="0" y2="11" />
        </g>
      </g>

      {/* Glowing database cylinder structures & server vault */}
      <g transform="translate(48 -14)">
        <ellipse cx="0" cy="-16" rx="14" ry="5" fill="#FBBF24" />
        <rect x="-14" y="-16" width="28" height="24" fill="#B45309" />
        <ellipse cx="0" cy="8" rx="14" ry="5" fill="#78350F" />
        <path d="M-14 -8 Q0 -3 14 -8 M-14 0 Q0 5 14 0" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
      </g>

      {/* Arched underground server chamber hint in cliff */}
      <path d="M-26 60 V44 A10 10 0 0 1 -6 44 V60 Z" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.5" />
      <line x1="-21" y1="48" x2="-11" y2="48" stroke="#FBBF24" strokeWidth="2" />
      <line x1="-21" y1="53" x2="-11" y2="53" stroke="#22D3EE" strokeWidth="2" />
    </g>
  );
}

function World3SoftwareBuilderCity() {
  return (
    <g>
      <IslandBase worldIndex={3} />

      {/* Neon Skyscrapers */}
      <g>
        <rect x="-62" y="-44" width="24" height="50" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        <rect x="-56" y="-36" width="5" height="6" fill="#38BDF8" />
        <rect x="-47" y="-36" width="5" height="6" fill="#FB7185" />
        <rect x="-56" y="-24" width="5" height="6" fill="#38BDF8" />
        <rect x="-47" y="-24" width="5" height="6" fill="#38BDF8" />

        <rect x="-24" y="-74" width="30" height="80" rx="2" fill="#1E293B" stroke="#FB7185" strokeWidth="1.6" />
        <line x1="-9" y1="-74" x2="-9" y2="-92" stroke="#FB7185" strokeWidth="2" />
        <circle cx="-9" cy="-93" r="3" fill="#FB7185" />
        <rect x="-18" y="-64" width="18" height="4" fill="#38BDF8" />
        <rect x="-18" y="-54" width="18" height="4" fill="#FB7185" />
        <rect x="-18" y="-44" width="18" height="4" fill="#38BDF8" />

        <rect x="20" y="-54" width="26" height="60" rx="2" fill="#0F172A" stroke="#60A5FA" strokeWidth="1.5" />
        <rect x="26" y="-44" width="14" height="5" fill="#64F4C3" />
        <rect x="26" y="-32" width="14" height="5" fill="#38BDF8" />
      </g>

      {/* Skybridge & animated data flow */}
      <path d="M-38 -22 H20" stroke="#38BDF8" strokeWidth="4" />
      <path d="M-38 -22 H20" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="4 6" className="sb-path-flow" />

      {/* Floating UI Billboard */}
      <g className="sb-float-slow" transform="translate(56 -32)">
        <rect x="-16" y="-12" width="32" height="20" rx="4" fill="#172554" stroke="#FB7185" strokeWidth="1.5" />
        <text x="-10" y="1" fill="#F8FAFC" fontFamily="monospace" fontSize="9" fontWeight="700">{`<UI/>`}</text>
      </g>

      {/* Developer Workspace Pod */}
      <path d="M-24 14 A14 10 0 0 1 4 14 Z" fill="#38BDF8" opacity="0.65" stroke="#BAE6FD" strokeWidth="1.2" />
    </g>
  );
}

function World4AIDimension() {
  return (
    <g>
      <IslandBase worldIndex={4} />

      {/* Luminous Orbiting Planet & Ring */}
      <g transform="translate(-44 -54)">
        <circle cx="0" cy="0" r="14" fill="#8B5CF6" stroke="#E9D5FF" strokeWidth="1.5" />
        <ellipse cx="0" cy="0" rx="24" ry="7" fill="none" stroke="#22D3EE" strokeWidth="2" transform="rotate(-18)" />
      </g>

      {/* Floating Geometric Crystal Core */}
      <g className="sb-float-mid" transform="translate(0 -36)">
        <path d="M0 -30 L20 -6 L0 22 L-20 -6 Z" fill="#A855F7" stroke="#22D3EE" strokeWidth="1.8" />
        <path d="M0 -30 L20 -6 L0 0 Z" fill="#E9D5FF" opacity="0.55" />
      </g>

      {/* Neural Network Nodes & Synapses */}
      <g stroke="#22D3EE" strokeWidth="1.6" opacity="0.9">
        <line x1="-54" y1="0" x2="-18" y2="-18" />
        <line x1="-18" y1="-18" x2="22" y2="-16" />
        <line x1="22" y1="-16" x2="58" y2="2" />
        <line x1="-54" y1="0" x2="0" y2="16" />
        <line x1="0" y1="16" x2="58" y2="2" />
        <circle cx="-54" cy="0" r="4.5" fill="#22D3EE" />
        <circle cx="-18" cy="-18" r="4.5" fill="#C084FC" />
        <circle cx="22" cy="-16" r="4.5" fill="#22D3EE" />
        <circle cx="58" cy="2" r="4.5" fill="#C084FC" />
        <circle cx="0" cy="16" r="4.5" fill="#F8FAFC" />
      </g>

      {/* Digital Galaxy Orbit Ring */}
      <ellipse cx="44" cy="-56" rx="18" ry="6" fill="none" stroke="#C084FC" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="44" cy="-56" r="5" fill="#22D3EE" />
    </g>
  );
}

function World5InternshipCitadel() {
  return (
    <g>
      <IslandBase worldIndex={5} hasWaterfall waterColor="#60A5FA" />

      {/* Career Spire Towers */}
      <rect x="-56" y="-44" width="16" height="50" fill="#1E3A8A" stroke="#FBBF24" strokeWidth="1.2" />
      <path d="M-59 -44 L-48 -64 L-37 -44 Z" fill="#FBBF24" />
      <rect x="40" y="-44" width="16" height="50" fill="#1E3A8A" stroke="#FBBF24" strokeWidth="1.2" />
      <path d="M37 -44 L48 -64 L59 -44 Z" fill="#FBBF24" />

      {/* Golden Illuminated Central Citadel & Trophy Dome */}
      <rect x="-34" y="-54" width="68" height="60" rx="3" fill="#172554" stroke="#FBBF24" strokeWidth="1.8" />
      <path d="M-24 -54 A24 22 0 0 1 24 -54 Z" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="1.4" />
      <line x1="0" y1="-76" x2="0" y2="-92" stroke="#F8FAFC" strokeWidth="2.2" />
      <path d="M0 -92 L18 -86 L0 -80 Z" fill="#FBBF24" />

      {/* Grand Entrance Gate */}
      <path d="M-12 6 V-18 A12 12 0 0 1 12 -18 V6 Z" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2" />

      {/* Final Capstone Arena Ring */}
      <ellipse cx="0" cy="20" rx="32" ry="9" fill="none" stroke="#F8FAFC" strokeWidth="2" />

      {/* Floating Achievement Emblems */}
      <g className="sb-float-slow">
        <circle cx="-48" cy="-76" r="5" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="1.2" />
        <circle cx="48" cy="-76" r="5" fill="#FBBF24" stroke="#F8FAFC" strokeWidth="1.2" />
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

export function IsometricWorldIsland({
  worldIndex,
  state,
  selected,
  onCareerRoute,
}: IslandProps) {
  const { palette } = WORLD_THEMES[worldIndex] ?? WORLD_THEMES[0];
  const ArtComponent = ISLAND_ART[worldIndex] ?? World0ProgrammingForest;
  const isLocked = state === 'locked';
  const isCompleted = state === 'completed';

  return (
    <g>
      {/* Active Career Route Outer Ring */}
      {onCareerRoute && !isLocked && (
        <ellipse
          cx="0"
          cy="14"
          rx="142"
          ry="74"
          fill="none"
          stroke="#64F4C3"
          strokeWidth="2"
          strokeDasharray="8 6"
          opacity="0.7"
        />
      )}

      {/* Selected Target Reticle */}
      {selected && (
        <ellipse
          cx="0"
          cy="14"
          rx="150"
          ry="80"
          fill="none"
          stroke={palette.primary}
          strokeWidth="3"
          opacity="0.95"
        />
      )}

      {/* Available Soft Glow */}
      {state === 'available' && (
        <ellipse cx="0" cy="14" rx="134" ry="68" fill={palette.glow} opacity="0.16" />
      )}

      {/* Main Isometric Island Art (desaturated when locked) */}
      <g
        style={
          isLocked
            ? { filter: 'saturate(0.32) brightness(0.72)' }
            : undefined
        }
      >
        <ArtComponent />
      </g>

      {/* Subtle Mist Veil + Lock Crest when Locked */}
      {isLocked && (
        <g>
          <ellipse cx="-24" cy="8" rx="74" ry="20" fill="#94A3B8" opacity="0.24" className="sb-cloud-drift" />
          <ellipse cx="26" cy="22" rx="68" ry="18" fill="#CBD5E1" opacity="0.2" className="sb-cloud-drift" />
          <g transform="translate(86 -54)">
            <circle cx="0" cy="0" r="16" fill="#080D1A" stroke="#FBBF24" strokeWidth="2" />
            <path d="M-5 -2 V-5 A5 5 0 0 1 5 -5 V-2" fill="none" stroke="#FBBF24" strokeWidth="2" />
            <rect x="-7" y="-2" width="14" height="10" rx="2" fill="#FBBF24" />
          </g>
        </g>
      )}

      {/* Golden Victory Flag + Emblem when Completed */}
      {isCompleted && (
        <g transform="translate(84 -54)">
          <circle cx="0" cy="0" r="17" fill="#080D1A" stroke="#FBBF24" strokeWidth="2.4" />
          <path d="M-5 8 V-10 L8 -5 L-5 0" fill="#FBBF24" stroke="#FBBF24" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}
