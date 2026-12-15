import { memo, useId } from 'react';
import type { RegionArtProps } from './RegionArtShared';

export const ForestRegionArt = memo(function ForestRegionArt({
  animateAmbient,
  lowPerformanceMode,
}: RegionArtProps) {
  const uid = useId().replace(/:/g, '');
  const fireflies = lowPerformanceMode
    ? []
    : [
        { x: 165, y: 290, r: 2.8, d: '0s' },
        { x: 350, y: 210, r: 2.2, d: '0.8s' },
        { x: 520, y: 470, r: 2.6, d: '1.4s' },
        { x: 740, y: 170, r: 3.1, d: '2.1s' },
        { x: 960, y: 290, r: 2.4, d: '0.4s' },
        { x: 1050, y: 520, r: 2.9, d: '1.9s' },
      ];

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`f-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#06141C" />
          <stop offset="55%" stopColor="#0A2429" />
          <stop offset="100%" stopColor="#0C2E2B" />
        </linearGradient>
        <radialGradient id={`f-glow-${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#64F4C3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`f-stream-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#f-sky-${uid})`} />
      <ellipse cx="640" cy="360" rx="560" ry="300" fill={`url(#f-glow-${uid})`} />

      {/* Distant Misty Canopy Silhouettes */}
      <path
        d="M0 245 Q130 160 280 230 T580 215 T890 190 T1280 235 L1280 720 L0 720 Z"
        fill="#082022"
        opacity="0.88"
      />
      <path
        d="M0 320 Q190 250 380 315 T790 295 T1280 325 L1280 720 L0 720 Z"
        fill="#0B2A2B"
        opacity="0.9"
      />

      {/* Soft Sunbeam Shafts */}
      <g opacity="0.08" fill="#64F4C3">
        <polygon points="180,0 320,0 440,720 260,720" />
        <polygon points="590,0 710,0 820,720 670,720" />
        <polygon points="940,0 1050,0 1160,720 1010,720" />
      </g>

      {/* Winding Enchanted Stream & Waterfall */}
      <path
        d="M215 0 Q275 180 230 345 T345 565 Q410 645 420 720"
        fill="none"
        stroke={`url(#f-stream-${uid})`}
        strokeWidth="36"
        strokeLinecap="round"
      />
      <path
        d="M215 0 Q275 180 230 345 T345 565 Q410 645 420 720"
        fill="none"
        stroke="#99F6E4"
        strokeWidth="4"
        strokeDasharray={animateAmbient ? '16 14' : undefined}
        className={animateAmbient ? 'sb-waterfall-flow' : undefined}
        opacity="0.6"
      />

      {/* Forest Ground Terraces & Mossy Clearings */}
      <ellipse cx="130" cy="405" rx="95" ry="38" fill="#0F3D38" stroke="#2DD4BF" strokeOpacity="0.22" />
      <ellipse cx="645" cy="380" rx="110" ry="44" fill="#0F3D38" stroke="#64F4C3" strokeOpacity="0.22" />
      <ellipse cx="870" cy="190" rx="96" ry="36" fill="#0F3D38" stroke="#64F4C3" strokeOpacity="0.2" />
      <ellipse cx="1115" cy="530" rx="115" ry="125" fill="#0D3532" stroke="#2DD4BF" strokeOpacity="0.2" />

      {/* Background Pines & Ancient Trees */}
      {[
        { x: 65, y: 265, s: 1.3 },
        { x: 185, y: 180, s: 1.1 },
        { x: 405, y: 195, s: 1.25 },
        { x: 560, y: 165, s: 1.05 },
        { x: 755, y: 120, s: 1.2 },
        { x: 1020, y: 195, s: 1.35 },
        { x: 1210, y: 250, s: 1.3 },
        { x: 145, y: 615, s: 1.25 },
        { x: 675, y: 615, s: 1.15 },
      ].map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`} opacity="0.8">
          <rect x="-4" y="0" width="8" height="24" fill="#3B2516" />
          <path d="M-24 2 L0 -32 L24 2 Z" fill="#0D4F46" />
          <path d="M-19 -14 L0 -46 L19 -14 Z" fill="#0F766E" />
          <path d="M-13 -28 L0 -58 L13 -28 Z" fill="#10B981" />
        </g>
      ))}

      {/* Glowing Mushrooms & Forest Lanterns */}
      {[
        { x: 195, y: 455, c: '#64F4C3' },
        { x: 445, y: 430, c: '#22D3EE' },
        { x: 735, y: 410, c: '#64F4C3' },
        { x: 960, y: 585, c: '#FBBF24' },
      ].map((m, idx) => (
        <g key={idx} transform={`translate(${m.x} ${m.y})`} opacity="0.85">
          <rect x="-2" y="0" width="4" height="9" fill="#E2E8F0" />
          <path d="M-10 2 Q0 -11 10 2 Z" fill={m.c} />
        </g>
      ))}

      {/* Floating Fireflies */}
      {fireflies.map((f, idx) => (
        <circle
          key={idx}
          cx={f.x}
          cy={f.y}
          r={f.r}
          fill="#64F4C3"
          className={animateAmbient ? 'sb-twinkle' : undefined}
          style={animateAmbient ? { animationDelay: f.d } : { opacity: 0.65 }}
        />
      ))}
    </g>
  );
});
