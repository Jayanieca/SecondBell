import { useState } from 'react';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from './CharacterPortrait';

interface HeroFantasySceneProps {
  user: UserProfile;
}

const STARS = [
  { x: 64, y: 52, r: 1.4, delay: '0s' },
  { x: 142, y: 88, r: 1.8, delay: '0.7s' },
  { x: 235, y: 40, r: 1.3, delay: '1.2s' },
  { x: 318, y: 66, r: 1.7, delay: '0.4s' },
  { x: 430, y: 38, r: 2.0, delay: '1.5s' },
  { x: 520, y: 74, r: 1.4, delay: '0.9s' },
  { x: 615, y: 48, r: 1.9, delay: '1.8s' },
  { x: 694, y: 92, r: 1.3, delay: '0.3s' },
  { x: 750, y: 56, r: 1.6, delay: '1.1s' },
  { x: 190, y: 145, r: 1.2, delay: '1.6s' },
  { x: 390, y: 118, r: 1.4, delay: '0.2s' },
  { x: 665, y: 158, r: 1.5, delay: '1.3s' },
];

const TECH_GLYPHS = [
  { label: '{ }', x: 148, y: 196, color: '#64F4C3', cls: 'sb-float-mid' },
  { label: '</>', x: 325, y: 156, color: '#22D3EE', cls: 'sb-float-slow' },
  { label: 'λ', x: 472, y: 110, color: '#8B5CF6', cls: 'sb-float-mid' },
  { label: '01', x: 696, y: 198, color: '#FBBF24', cls: 'sb-float-slow' },
  { label: '>_', x: 266, y: 332, color: '#64F4C3', cls: 'sb-float-mid' },
];

export function HeroFantasyScene({ user }: HeroFantasySceneProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (user.preferences.reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setOffset({ x: nx, y: ny });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="relative h-full w-full select-none overflow-hidden"
    >
      <svg
        viewBox="0 0 800 560"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Fantasy-tech landscape showing floating islands, distant castle, futuristic spires, glowing paths, and player explorer"
      >
        <defs>
          <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080D1A" />
            <stop offset="52%" stopColor="#121D3D" />
            <stop offset="100%" stopColor="#1B2A4F" />
          </linearGradient>
          <radialGradient id="hero-moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-path-glow" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#64F4C3" />
            <stop offset="50%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="spire-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#23335C" />
            <stop offset="100%" stopColor="#0B1122" />
          </linearGradient>
        </defs>

        {/* Night Sky */}
        <rect width="800" height="560" fill="url(#hero-sky)" />

        {/* Atmospheric Aura & Moon */}
        <circle cx="565" cy="148" r="185" fill="url(#hero-moon-glow)" />
        <circle cx="565" cy="148" r="56" fill="#FDE68A" opacity="0.92" />
        <circle cx="580" cy="136" r="50" fill="#0B1328" opacity="0.16" />

        {/* Twinkling Stars */}
        {STARS.map((st, idx) => (
          <circle
            key={idx}
            cx={st.x}
            cy={st.y}
            r={st.r}
            fill="#F8FAFC"
            className="sb-twinkle"
            style={{ animationDelay: st.delay }}
          />
        ))}

        {/* Soft Drifting Clouds */}
        <g
          opacity="0.22"
          style={{
            transform: `translate(${offset.x * 0.25}px, ${offset.y * 0.25}px)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          <rect x="85" y="138" width="132" height="14" rx="7" fill="#22D3EE" />
          <rect x="115" y="128" width="80" height="12" rx="6" fill="#64F4C3" />
          <rect x="440" y="96" width="160" height="14" rx="7" fill="#8B5CF6" />
          <rect x="612" y="162" width="120" height="12" rx="6" fill="#22D3EE" />
        </g>

        {/* Distant Mountain Range */}
        <g
          style={{
            transform: `translate(${offset.x * 0.35}px, ${offset.y * 0.25}px)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          <path d="M-20 400 L110 228 L235 400 Z" fill="#131D38" />
          <path d="M140 400 L288 188 L435 400 Z" fill="#172445" />
          <path d="M288 188 L244 252 L286 242 L310 262 L332 248 Z" fill="#22D3EE" opacity="0.35" />
          <path d="M350 400 L495 224 L650 400 Z" fill="#111A33" />
          <path d="M560 400 L690 210 L820 400 Z" fill="#162242" />
          <path d="M690 210 L656 264 L692 254 L722 270 Z" fill="#8B5CF6" opacity="0.32" />
        </g>

        {/* Floating Island Left (Magical Forest + Tech Beacon) */}
        <g
          className="sb-float-slow"
          style={{
            transform: `translate(${offset.x * 0.55}px, ${offset.y * 0.4}px)`,
          }}
        >
          <path d="M74 265 L208 265 L182 316 L136 336 L98 308 Z" fill="#141F3B" />
          <path d="M70 265 Q141 248 212 265 L196 276 L88 276 Z" fill="#64F4C3" opacity="0.72" />
          {/* Bioluminescent pine trees */}
          <path d="M108 262 L120 224 L132 262 Z" fill="#0F3A3D" />
          <path d="M126 262 L141 212 L156 262 Z" fill="#145053" />
          <path d="M150 262 L162 230 L174 262 Z" fill="#0F3A3D" />
          <circle cx="141" cy="212" r="3" fill="#64F4C3" />
          {/* Crystal vein */}
          <path d="M132 292 L141 312 L150 294 Z" fill="#22D3EE" opacity="0.85" />
        </g>

        {/* Distant Illuminated Castle & Futuristic Spires */}
        <g
          style={{
            transform: `translate(${offset.x * 0.5}px, ${offset.y * 0.35}px)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          {/* Futuristic Tech Towers on far right */}
          <rect x="652" y="218" width="28" height="160" rx="4" fill="url(#spire-grad)" />
          <rect x="652" y="218" width="28" height="3" fill="#22D3EE" />
          <rect x="660" y="236" width="4" height="70" fill="#22D3EE" opacity="0.55" />
          <rect x="688" y="246" width="24" height="132" rx="4" fill="url(#spire-grad)" />
          <rect x="688" y="246" width="24" height="3" fill="#8B5CF6" />

          {/* Citadel Castle */}
          <path d="M446 378 L496 312 L628 308 L672 378 Z" fill="#0A1022" />
          {/* Castle Towers */}
          {[
            { x: 492, h: 98, w: 28 },
            { x: 526, h: 124, w: 32 },
            { x: 565, h: 152, w: 38 },
            { x: 604, h: 120, w: 30 },
            { x: 636, h: 94, w: 26 },
          ].map((t, idx) => (
            <g key={idx}>
              <rect x={t.x - t.w / 2} y={320 - t.h} width={t.w} height={t.h} fill="#0E152D" />
              <path
                d={`M${t.x - t.w * 0.72} ${320 - t.h} L${t.x} ${320 - t.h - t.w * 1.15} L${t.x + t.w * 0.72} ${320 - t.h} Z`}
                fill="#17223B"
              />
              <path
                d={`M${t.x} ${320 - t.h - t.w * 1.15 - 16} L${t.x + 18} ${320 - t.h - t.w * 1.15 - 11} L${t.x} ${320 - t.h - t.w * 1.15 - 5} Z`}
                fill={idx === 2 ? '#64F4C3' : '#FBBF24'}
              />
              <rect
                x={t.x - 3}
                y={320 - t.h + 18}
                width="6"
                height="12"
                rx="2"
                fill="#FBBF24"
              />
              <rect
                x={t.x - 3}
                y={320 - t.h + 40}
                width="6"
                height="12"
                rx="2"
                fill="#22D3EE"
                opacity="0.8"
              />
            </g>
          ))}
          {/* Illuminated Archway */}
          <path d="M551 344 V320 A14 14 0 0 1 579 320 V344 Z" fill="#FDE68A" />
        </g>

        {/* Magical Foreground Valley & Glowing Pathway */}
        <path
          d="M0 426 Q180 392 340 420 T800 394 L800 560 L0 560 Z"
          fill="#0B1326"
        />

        {/* Luminous Pathway winding toward Citadel */}
        <path
          d="M270 462 C360 444, 415 415, 476 392 C515 377, 545 362, 565 344"
          fill="none"
          stroke="url(#hero-path-glow)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M270 462 C360 444, 415 415, 476 392 C515 377, 545 362, 565 344"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="2"
          strokeDasharray="6 10"
          opacity="0.65"
        />

        {/* Floating Foreground Hero Island + Adventurer */}
        <g
          style={{
            transform: `translate(${offset.x * 0.75}px, ${offset.y * 0.55}px)`,
            transition: 'transform 0.2s ease-out',
          }}
        >
          {/* Floating Platform Rock */}
          <path d="M168 452 L396 452 L346 518 L272 536 L202 504 Z" fill="#131D38" />
          <path d="M160 452 Q282 430 404 452 L374 468 L188 468 Z" fill="#64F4C3" opacity="0.88" />
          {/* Magical forest trees beside hero */}
          <path d="M188 450 L205 398 L222 450 Z" fill="#0F3542" />
          <path d="M342 450 L358 402 L374 450 Z" fill="#0F3542" />

          {/* Adventurer Character */}
          <g transform="translate(230 336) scale(1.06)" className="sb-float-slow">
            <PersonGraphic profile={user} />
          </g>
        </g>

        {/* Floating Technical Symbols */}
        {TECH_GLYPHS.map((g, idx) => (
          <g
            key={idx}
            className={g.cls}
            style={{
              transform: `translate(${offset.x * 0.9}px, ${offset.y * 0.7}px)`,
            }}
          >
            <rect
              x={g.x - 18}
              y={g.y - 16}
              width="42"
              height="28"
              rx="9"
              fill="#10182B"
              fillOpacity="0.85"
              stroke={g.color}
              strokeOpacity="0.45"
            />
            <text
              x={g.x + 3}
              y={g.y + 3}
              textAnchor="middle"
              fill={g.color}
              fontSize="13"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {g.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
