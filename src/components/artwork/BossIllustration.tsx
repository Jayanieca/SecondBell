import { getWorldIndexForLevel } from '../../data/loadCurriculum';

interface BossIllustrationProps {
  levelId: string;
  bossName: string;
  state?: 'idle' | 'hit' | 'defeated';
  className?: string;
}

const WORLD_ACCENTS = [
  { primary: '#64F4C3', secondary: '#22D3EE', glow: '#10B981', surface: '#0F2928' },
  { primary: '#22D3EE', secondary: '#818CF8', glow: '#38BDF8', surface: '#10213A' },
  { primary: '#FBBF24', secondary: '#22D3EE', glow: '#F59E0B', surface: '#251D12' },
  { primary: '#F472B6', secondary: '#22D3EE', glow: '#EC4899', surface: '#26142A' },
  { primary: '#A78BFA', secondary: '#22D3EE', glow: '#8B5CF6', surface: '#1C1433' },
  { primary: '#FBBF24', secondary: '#64F4C3', glow: '#FDE68A', surface: '#231E11' },
];

export function BossIllustration({
  levelId,
  bossName,
  state = 'idle',
  className = 'h-48 w-48',
}: BossIllustrationProps) {
  const worldIdx = Math.max(0, getWorldIndexForLevel(levelId));
  const palette = WORLD_ACCENTS[worldIdx] ?? WORLD_ACCENTS[0];
  const lower = bossName.toLowerCase();

  const isClockkeeper = lower.includes('clockkeeper') || lower.includes('timekeeper');
  const isOwl = isClockkeeper || lower.includes('owl');
  const isArray = lower.includes('array') || lower.includes('echo') || lower.includes('chain') || lower.includes('summit');
  const isNeural = lower.includes('neural') || lower.includes('vector') || lower.includes('oracle') || worldIdx === 4;
  const isCitadel = lower.includes('citadel') || lower.includes('champion') || lower.includes('captain') || worldIdx === 5;
  const isGate = lower.includes('gate') || lower.includes('skyline') || lower.includes('architect') || worldIdx === 3;

  const opacity = state === 'defeated' ? 0.65 : 1;
  const hitFlash = state === 'hit';

  return (
    <svg
      viewBox="0 0 220 220"
      className={`${className} transition-transform duration-300 ${
        hitFlash ? 'scale-95' : state === 'defeated' ? 'scale-90' : 'sb-float-mid'
      }`}
      role="img"
      aria-label={`${bossName} guardian artwork`}
      style={{ opacity }}
    >
      <defs>
        <radialGradient id={`boss-aura-${levelId}`} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={hitFlash ? '#FB7185' : palette.primary}
            stopOpacity="0.45"
          />
          <stop offset="65%" stopColor={palette.secondary} stopOpacity="0.14" />
          <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`boss-armor-${levelId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B1120" />
        </linearGradient>
      </defs>

      {/* Atmospheric Aura */}
      <circle cx="110" cy="110" r="96" fill={`url(#boss-aura-${levelId})`} />

      {/* Outer Orbit Ring */}
      <circle
        cx="110"
        cy="110"
        r="82"
        fill="none"
        stroke={hitFlash ? '#FB7185' : palette.secondary}
        strokeWidth="1.5"
        strokeDasharray="6 8"
        opacity="0.55"
      />

      {/* Base Pedestal */}
      <ellipse
        cx="110"
        cy="188"
        rx="58"
        ry="11"
        fill={palette.surface}
        stroke={palette.primary}
        strokeWidth="1.5"
        opacity="0.85"
      />

      {isOwl ? (
        /* MECHANICAL OWL / CLOCKKEEPER */
        <g>
          {/* Rotating Brass Gears behind Owl */}
          <g className="sb-gear-spin" opacity="0.85">
            <circle
              cx="60"
              cy="76"
              r="22"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="4"
              strokeDasharray="8 6"
            />
            <circle cx="60" cy="76" r="11" fill="#17223B" stroke="#FBBF24" strokeWidth="2" />
          </g>
          <g className="sb-gear-spin" opacity="0.85">
            <circle
              cx="160"
              cy="76"
              r="20"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="4"
              strokeDasharray="7 5"
            />
            <circle cx="160" cy="76" r="9" fill="#17223B" stroke="#22D3EE" strokeWidth="2" />
          </g>

          {/* Wings */}
          <path
            d="M52 108 C34 124 38 156 66 164 L76 130 Z"
            fill={`url(#boss-armor-${levelId})`}
            stroke={palette.primary}
            strokeWidth="2.2"
          />
          <path
            d="M168 108 C186 124 182 156 154 164 L144 130 Z"
            fill={`url(#boss-armor-${levelId})`}
            stroke={palette.primary}
            strokeWidth="2.2"
          />

          {/* Main Chassis */}
          <rect
            x="66"
            y="66"
            width="88"
            height="104"
            rx="38"
            fill={`url(#boss-armor-${levelId})`}
            stroke={hitFlash ? '#FB7185' : palette.primary}
            strokeWidth="2.8"
          />

          {/* Ear Tufts */}
          <polygon points="72,72 60,46 88,64" fill="#1E293B" stroke="#FBBF24" strokeWidth="2" />
          <polygon points="148,72 160,46 132,64" fill="#1E293B" stroke="#FBBF24" strokeWidth="2" />

          {/* Clockwork Dial Chest */}
          <circle cx="110" cy="134" r="24" fill="#080D1A" stroke="#FBBF24" strokeWidth="2.2" />
          <line x1="110" y1="134" x2="110" y2="118" stroke="#64F4C3" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="110" y1="134" x2="122" y2="138" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="110" cy="134" r="3" fill="#FBBF24" />

          {/* Glowing Goggle Eyes */}
          <circle cx="91" cy="92" r="14" fill="#080D1A" stroke="#22D3EE" strokeWidth="2.5" />
          <circle cx="129" cy="92" r="14" fill="#080D1A" stroke="#22D3EE" strokeWidth="2.5" />
          <circle
            cx="91"
            cy="92"
            r="6"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#64F4C3'}
          />
          <circle
            cx="129"
            cy="92"
            r="6"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#64F4C3'}
          />
          {/* Beak */}
          <polygon points="104,98 116,98 110,108" fill="#FBBF24" />
        </g>
      ) : isArray ? (
        /* ARRAY GUARDIAN / STONE CRYSTAL GOLEM WITH INDEX TILES */
        <g>
          {/* Floating Numbered Array Tiles */}
          {[
            { x: 26, y: 74, label: '[0]' },
            { x: 162, y: 74, label: '[1]' },
            { x: 30, y: 136, label: '[2]' },
            { x: 158, y: 136, label: '[3]' },
          ].map((tile) => (
            <g key={tile.label}>
              <rect
                x={tile.x}
                y={tile.y}
                width="32"
                height="24"
                rx="6"
                fill="#0F172A"
                stroke={palette.primary}
                strokeWidth="1.8"
              />
              <text
                x={tile.x + 16}
                y={tile.y + 16}
                textAnchor="middle"
                fill={palette.primary}
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {tile.label}
              </text>
            </g>
          ))}

          {/* Golem Shoulders */}
          <polygon
            points="54,104 80,82 140,82 166,104 152,164 68,164"
            fill={`url(#boss-armor-${levelId})`}
            stroke={hitFlash ? '#FB7185' : palette.primary}
            strokeWidth="2.8"
          />
          {/* Crystal Crest Head */}
          <polygon
            points="110,38 136,64 128,88 92,88 84,64"
            fill="#17223B"
            stroke={palette.secondary}
            strokeWidth="2.5"
          />
          {/* Visor Eye */}
          <rect
            x="92"
            y="66"
            width="36"
            height="9"
            rx="4"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#22D3EE'}
          />
          {/* Core Crystal Matrix */}
          <polygon
            points="110,104 128,124 110,146 92,124"
            fill={palette.primary}
            fillOpacity="0.25"
            stroke={palette.primary}
            strokeWidth="2.2"
          />
          <circle cx="110" cy="125" r="5" fill={palette.secondary} />
        </g>
      ) : isNeural ? (
        /* NEURAL PILOT / AI COSMIC ENTITY */
        <g>
          {/* Neural Synaptic Links */}
          <line x1="50" y1="68" x2="110" y2="110" stroke="#A78BFA" strokeWidth="1.8" opacity="0.65" />
          <line x1="170" y1="68" x2="110" y2="110" stroke="#22D3EE" strokeWidth="1.8" opacity="0.65" />
          <line x1="48" y1="146" x2="110" y2="110" stroke="#22D3EE" strokeWidth="1.8" opacity="0.65" />
          <line x1="172" y1="146" x2="110" y2="110" stroke="#A78BFA" strokeWidth="1.8" opacity="0.65" />

          {[
            { cx: 50, cy: 68, c: '#22D3EE' },
            { cx: 170, cy: 68, c: '#A78BFA' },
            { cx: 48, cy: 146, c: '#64F4C3' },
            { cx: 172, cy: 146, c: '#F472B6' },
          ].map((node, i) => (
            <circle
              key={i}
              cx={node.cx}
              cy={node.cy}
              r="9"
              fill="#080D1A"
              stroke={node.c}
              strokeWidth="2.5"
            />
          ))}

          {/* Orbital Rings */}
          <ellipse
            cx="110"
            cy="110"
            rx="56"
            ry="22"
            transform="rotate(-24 110 110)"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2"
          />
          <ellipse
            cx="110"
            cy="110"
            rx="56"
            ry="22"
            transform="rotate(24 110 110)"
            fill="none"
            stroke="#A78BFA"
            strokeWidth="2"
          />

          {/* Central Neural Core */}
          <circle
            cx="110"
            cy="110"
            r="34"
            fill={`url(#boss-armor-${levelId})`}
            stroke={hitFlash ? '#FB7185' : '#A78BFA'}
            strokeWidth="3"
          />
          <circle
            cx="110"
            cy="110"
            r="16"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#22D3EE'}
            fillOpacity="0.85"
          />
          <circle cx="110" cy="110" r="6" fill="#F8FAFC" />
        </g>
      ) : isCitadel ? (
        /* CITADEL CHAMPION / GOLDEN WINGED GUARDIAN */
        <g>
          {/* Radiant Golden Wings */}
          <path
            d="M74 96 L28 56 L42 104 L24 126 L74 134 Z"
            fill="#FBBF24"
            fillOpacity="0.22"
            stroke="#FBBF24"
            strokeWidth="2.2"
          />
          <path
            d="M146 96 L192 56 L178 104 L196 126 L146 134 Z"
            fill="#FBBF24"
            fillOpacity="0.22"
            stroke="#FBBF24"
            strokeWidth="2.2"
          />

          {/* Crown / Halo */}
          <path
            d="M84 54 L94 34 L110 48 L126 34 L136 54 Z"
            fill="#FBBF24"
            stroke="#FDE68A"
            strokeWidth="1.8"
          />

          {/* Shield Body */}
          <path
            d="M72 74 L148 74 L140 144 L110 172 L80 144 Z"
            fill={`url(#boss-armor-${levelId})`}
            stroke={hitFlash ? '#FB7185' : '#FBBF24'}
            strokeWidth="3"
          />
          {/* Helmet Visor */}
          <polygon
            points="92,66 128,66 120,86 100,86"
            fill="#1E293B"
            stroke="#64F4C3"
            strokeWidth="2"
          />
          <rect
            x="98"
            y="72"
            width="24"
            height="6"
            rx="3"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#64F4C3'}
          />
          {/* Second Bell Crest Emblem */}
          <path
            d="M110 100 C102 100 98 106 98 115 V126 H122 V115 C122 106 118 100 110 100 Z"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.4"
          />
          <circle cx="110" cy="132" r="3.5" fill="#64F4C3" />
        </g>
      ) : isGate ? (
        /* GATE ARCHITECT / BUILDER CITY CONSTRUCT */
        <g>
          {/* Portal Frame */}
          <rect
            x="48"
            y="54"
            width="124"
            height="116"
            rx="18"
            fill="none"
            stroke={palette.secondary}
            strokeWidth="2.5"
            strokeDasharray="10 5"
          />
          {/* Construct Core */}
          <polygon
            points="110,48 156,96 142,158 78,158 64,96"
            fill={`url(#boss-armor-${levelId})`}
            stroke={hitFlash ? '#FB7185' : palette.primary}
            strokeWidth="2.8"
          />
          <text
            x="110"
            y="102"
            textAnchor="middle"
            fill={palette.secondary}
            fontSize="20"
            fontFamily="monospace"
            fontWeight="bold"
          >
            &lt;/&gt;
          </text>
          <rect
            x="88"
            y="118"
            width="44"
            height="8"
            rx="4"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : palette.primary}
          />
        </g>
      ) : (
        /* REGISTER SENTINEL / CORE SYSTEMS AUTOMATON */
        <g>
          {/* Logic Pins */}
          {[74, 98, 122, 146].map((x) => (
            <g key={x}>
              <line x1={x} y1="48" x2={x} y2="66" stroke="#FBBF24" strokeWidth="3" />
              <line x1={x} y1="158" x2={x} y2="174" stroke="#FBBF24" strokeWidth="3" />
            </g>
          ))}
          <rect
            x="62"
            y="66"
            width="96"
            height="92"
            rx="16"
            fill={`url(#boss-armor-${levelId})`}
            stroke={hitFlash ? '#FB7185' : palette.primary}
            strokeWidth="3"
          />
          <rect
            x="78"
            y="84"
            width="64"
            height="24"
            rx="6"
            fill="#080D1A"
            stroke={palette.secondary}
            strokeWidth="2"
          />
          <circle
            cx="96"
            cy="96"
            r="5"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#64F4C3'}
          />
          <circle
            cx="124"
            cy="96"
            r="5"
            fill={state === 'defeated' ? '#475569' : hitFlash ? '#FB7185' : '#64F4C3'}
          />
          <text
            x="110"
            y="138"
            textAnchor="middle"
            fill={palette.primary}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="bold"
          >
            0101 · REG
          </text>
        </g>
      )}

      {/* Hit / Defeat Overlay */}
      {state === 'defeated' && (
        <g>
          <circle cx="172" cy="52" r="18" fill="#0F2928" stroke="#64F4C3" strokeWidth="2.5" />
          <path
            d="M164 52 L170 58 L181 46"
            fill="none"
            stroke="#64F4C3"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
