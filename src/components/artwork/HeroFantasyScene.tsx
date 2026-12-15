import { useState } from 'react';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from './CharacterPortrait';

interface HeroFantasySceneProps {
  user: UserProfile;
}

const STARS = [
  { x: 58, y: 48, r: 1.3, delay: '0s' },
  { x: 136, y: 84, r: 1.7, delay: '0.7s' },
  { x: 224, y: 38, r: 1.2, delay: '1.2s' },
  { x: 318, y: 66, r: 1.8, delay: '0.4s' },
  { x: 422, y: 34, r: 2.0, delay: '1.5s' },
  { x: 518, y: 74, r: 1.4, delay: '0.9s' },
  { x: 615, y: 44, r: 1.9, delay: '1.8s' },
  { x: 696, y: 88, r: 1.3, delay: '0.3s' },
  { x: 752, y: 52, r: 1.6, delay: '1.1s' },
  { x: 185, y: 142, r: 1.2, delay: '1.6s' },
  { x: 386, y: 114, r: 1.4, delay: '0.2s' },
  { x: 668, y: 156, r: 1.5, delay: '1.3s' },
  { x: 96, y: 188, r: 1.1, delay: '2.1s' },
  { x: 468, y: 168, r: 1.3, delay: '0.8s' },
];

const MOTES = [
  { x: 186, y: 392, r: 2.2, color: '#64F4C3', cls: 'sb-float-mid' },
  { x: 298, y: 360, r: 1.8, color: '#22D3EE', cls: 'sb-float-slow' },
  { x: 395, y: 406, r: 2.4, color: '#64F4C3', cls: 'sb-float-mid' },
  { x: 492, y: 358, r: 1.8, color: '#FBBF24', cls: 'sb-float-slow' },
  { x: 618, y: 316, r: 2.0, color: '#22D3EE', cls: 'sb-float-mid' },
];

export function HeroFantasyScene({ user }: HeroFantasySceneProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (user.preferences.reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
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
        aria-label="Atmospheric fantasy-tech horizon showing floating skill islands, distant citadel, illuminated pathway, and player explorer"
      >
        <defs>
          <linearGradient id="hero-sky-v2" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#060A14" />
            <stop offset="48%" stopColor="#0E1730" />
            <stop offset="100%" stopColor="#162547" />
          </linearGradient>

          <linearGradient id="hero-aurora" x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0%" stopColor="#64F4C3" stopOpacity="0" />
            <stop offset="35%" stopColor="#64F4C3" stopOpacity="0.2" />
            <stop offset="68%" stopColor="#22D3EE" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="hero-moon-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.32" />
            <stop offset="45%" stopColor="#22D3EE" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="hero-bridge-glow" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#64F4C3" />
            <stop offset="52%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>

          <linearGradient id="hero-cliff-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B5B53" />
            <stop offset="100%" stopColor="#0E2C33" />
          </linearGradient>

          <linearGradient id="spire-grad-v2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E2D54" />
            <stop offset="100%" stopColor="#090F1E" />
          </linearGradient>
        </defs>

        {/* Deep Night Sky */}
        <rect width="800" height="560" fill="url(#hero-sky-v2)" />

        {/* Subtle Aurora Ribbon */}
        <path
          d="M-40 175 Q180 112 390 164 T840 118 L840 218 Q620 250 400 205 T-40 235 Z"
          fill="url(#hero-aurora)"
          className="sb-cloud-drift"
        />

        {/* Moon & Atmospheric Corona */}
        <circle cx="574" cy="142" r="205" fill="url(#hero-moon-halo)" />
        <circle cx="574" cy="142" r="54" fill="#FEF3C7" opacity="0.94" />
        <circle cx="590" cy="130" r="48" fill="#0B1328" opacity="0.14" />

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

        {/* Far Mountain Silhouettes */}
        <g
          style={{
            transform: `translate(${offset.x * 0.25}px, ${offset.y * 0.2}px)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          <path d="M-30 412 L104 236 L240 412 Z" fill="#0F1831" />
          <path d="M132 412 L286 192 L438 412 Z" fill="#131F3F" />
          <path d="M286 192 L248 250 L286 240 L314 260 L334 246 Z" fill="#38BDF8" opacity="0.25" />
          <path d="M352 412 L498 228 L658 412 Z" fill="#0E172E" />
          <path d="M560 412 L696 206 L830 412 Z" fill="#131E3C" />
          <path d="M696 206 L662 262 L696 252 L726 268 Z" fill="#8B5CF6" opacity="0.22" />
        </g>

        {/* Soft Mist Layer */}
        <ellipse cx="420" cy="396" rx="430" ry="46" fill="#22D3EE" opacity="0.06" />

        {/* Distant Floating Island Left (Programming Forest Outpost) */}
        <g
          className="sb-float-slow"
          style={{
            transform: `translate(${offset.x * 0.48}px, ${offset.y * 0.35}px)`,
          }}
        >
          <path d="M78 268 L204 268 L178 318 L136 338 L100 310 Z" fill="#101B34" />
          <path d="M72 268 Q141 250 210 268 L194 279 L88 279 Z" fill="#176559" />
          <path d="M72 268 Q141 250 210 268" fill="none" stroke="#64F4C3" strokeWidth="1.5" opacity="0.7" />
          <path d="M108 265 L120 226 L132 265 Z" fill="#0D3B3E" />
          <path d="M126 265 L141 212 L156 265 Z" fill="#115152" />
          <path d="M150 265 L162 232 L174 265 Z" fill="#0D3B3E" />
          <circle cx="141" cy="212" r="2.8" fill="#64F4C3" />
          <path d="M132 294 L141 314 L150 296 Z" fill="#22D3EE" opacity="0.78" />
        </g>

        {/* Citadel & Futuristic Spires */}
        <g
          style={{
            transform: `translate(${offset.x * 0.45}px, ${offset.y * 0.3}px)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          <rect x="656" y="218" width="26" height="162" rx="3" fill="url(#spire-grad-v2)" />
          <rect x="656" y="218" width="26" height="2.5" fill="#22D3EE" />
          <rect x="664" y="236" width="3" height="68" fill="#22D3EE" opacity="0.45" />
          <rect x="690" y="246" width="22" height="134" rx="3" fill="url(#spire-grad-v2)" />
          <rect x="690" y="246" width="22" height="2.5" fill="#8B5CF6" />

          {/* Citadel Base */}
          <path d="M446 382 L496 312 L628 308 L672 382 Z" fill="#080E1E" />
          {[
            { x: 492, h: 98, w: 28 },
            { x: 526, h: 124, w: 32 },
            { x: 565, h: 152, w: 38 },
            { x: 604, h: 120, w: 30 },
            { x: 636, h: 94, w: 26 },
          ].map((t, idx) => (
            <g key={idx}>
              <rect x={t.x - t.w / 2} y={322 - t.h} width={t.w} height={t.h} fill="#0D142B" />
              <path
                d={`M${t.x - t.w * 0.72} ${322 - t.h} L${t.x} ${322 - t.h - t.w * 1.15} L${t.x + t.w * 0.72} ${322 - t.h} Z`}
                fill="#15203C"
              />
              <path
                d={`M${t.x} ${322 - t.h - t.w * 1.15 - 16} L${t.x + 17} ${322 - t.h - t.w * 1.15 - 11} L${t.x} ${322 - t.h - t.w * 1.15 - 5} Z`}
                fill={idx === 2 ? '#64F4C3' : '#FBBF24'}
              />
              <rect x={t.x - 3} y={322 - t.h + 18} width="6" height="11" rx="2" fill="#FBBF24" />
              <rect x={t.x - 3} y={322 - t.h + 38} width="6" height="11" rx="2" fill="#22D3EE" opacity="0.75" />
            </g>
          ))}
          {/* Illuminated Archway Gate */}
          <path d="M551 346 V322 A14 14 0 0 1 579 322 V346 Z" fill="#FEF3C7" />
        </g>

        {/* Foreground Valley Silhouette */}
        <path
          d="M0 426 Q180 392 340 420 T800 394 L800 560 L0 560 Z"
          fill="#091022"
        />

        {/* Luminous Progression Path winding toward the Citadel */}
        <path
          d="M274 460 C360 442, 416 414, 476 392 C516 377, 546 362, 565 346"
          fill="none"
          stroke="url(#hero-bridge-glow)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M274 460 C360 442, 416 414, 476 392 C516 377, 546 362, 565 346"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="1.8"
          strokeDasharray="6 10"
          className="sb-path-flow"
          opacity="0.78"
        />

        {/* Foreground Cliff Pedestal & Explorer */}
        <g
          style={{
            transform: `translate(${offset.x * 0.72}px, ${offset.y * 0.52}px)`,
            transition: 'transform 0.2s ease-out',
          }}
        >
          <path d="M164 454 L398 454 L348 520 L274 538 L200 506 Z" fill="#111B33" />
          <path d="M156 454 Q280 432 406 454 L376 470 L186 470 Z" fill="url(#hero-cliff-top)" />
          <path d="M156 454 Q280 432 406 454" fill="none" stroke="#64F4C3" strokeWidth="1.8" opacity="0.85" />
          <path d="M188 452 L205 398 L222 452 Z" fill="#0C313C" />
          <path d="M342 452 L358 402 L374 452 Z" fill="#0C313C" />

          {/* Adventurer */}
          <g transform="translate(230 336) scale(1.06)" className="sb-float-slow">
            <PersonGraphic profile={user} />
          </g>
        </g>

        {/* Atmospheric Light Motes */}
        {MOTES.map((m, idx) => (
          <circle
            key={idx}
            cx={m.x}
            cy={m.y}
            r={m.r}
            fill={m.color}
            opacity="0.85"
            className={m.cls}
          />
        ))}
      </svg>
    </div>
  );
}
