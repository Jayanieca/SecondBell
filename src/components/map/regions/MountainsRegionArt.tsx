import { memo, useId } from 'react';
import type { RegionArtProps } from './RegionArtShared';

export const MountainsRegionArt = memo(function MountainsRegionArt({
  animateAmbient,
  lowPerformanceMode,
}: RegionArtProps) {
  const uid = useId().replace(/:/g, '');
  const flakes = lowPerformanceMode
    ? []
    : [
        { x: 140, y: 120, r: 2.2, d: '0s' },
        { x: 320, y: 80, r: 1.8, d: '0.7s' },
        { x: 540, y: 140, r: 2.5, d: '1.3s' },
        { x: 760, y: 95, r: 2, d: '2.0s' },
        { x: 990, y: 130, r: 2.4, d: '0.4s' },
        { x: 1140, y: 210, r: 1.9, d: '1.7s' },
      ];

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`m-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#070D21" />
          <stop offset="55%" stopColor="#101D42" />
          <stop offset="100%" stopColor="#172A54" />
        </linearGradient>
        <linearGradient id={`m-lake-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#m-sky-${uid})`} />

      {/* Boreal Sky Aurora */}
      <path
        d="M60 110 Q410 40 760 125 T1220 85"
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="26"
        strokeOpacity="0.1"
        strokeLinecap="round"
        className={animateAmbient ? 'sb-aurora-drift' : undefined}
      />

      {/* Layered Alpine Ridge Silhouettes */}
      <path
        d="M0 440 L180 140 L330 280 L510 85 L710 290 L880 120 L1080 270 L1280 130 L1280 720 L0 720 Z"
        fill="#132248"
      />
      <path
        d="M0 530 L150 320 L310 430 L495 215 L690 420 L895 245 L1120 435 L1280 310 L1280 720 L0 720 Z"
        fill="#192D5C"
      />

      {/* Snow Caps */}
      <polygon points="510,85 556,155 524,162 505,142 472,160" fill="#E2E8F0" opacity="0.72" />
      <polygon points="880,120 925,182 895,188 874,170 842,188" fill="#E2E8F0" opacity="0.68" />
      <polygon points="180,140 218,195 190,202 175,188 150,202" fill="#CBD5E1" opacity="0.62" />

      {/* Frozen Glacial Lake & Chasm */}
      <ellipse cx="430" cy="605" rx="185" ry="52" fill={`url(#m-lake-${uid})`} stroke="#7DD3FC" strokeOpacity="0.35" />
      <path d="M310 602 L385 592 L465 612 L530 598" fill="none" stroke="#E0F2FE" strokeWidth="1.4" opacity="0.45" />

      {/* Crystal Spires scattered on Mountain Shelves */}
      {[
        { x: 350, y: 175, c: '#38BDF8' },
        { x: 960, y: 230, c: '#7DD3FC' },
        { x: 1020, y: 540, c: '#A78BFA' },
      ].map((k, idx) => (
        <g key={idx} transform={`translate(${k.x} ${k.y})`} opacity="0.82">
          <polygon points="-14,18 -4,-22 8,18" fill={k.c} />
          <polygon points="2,18 14,-12 22,18" fill="#BAE6FD" opacity="0.75" />
        </g>
      ))}

      {/* Mountain Constellation Arc in Upper Right */}
      <g stroke="#7DD3FC" strokeWidth="1.4" opacity="0.45">
        <line x1="990" y1="88" x2="1075" y2="62" />
        <line x1="1075" y1="62" x2="1175" y2="112" />
        <circle cx="990" cy="88" r="3.5" fill="#E0F2FE" />
        <circle cx="1075" cy="62" r="4" fill="#38BDF8" />
        <circle cx="1175" cy="112" r="3.5" fill="#E0F2FE" />
      </g>

      {/* Snowflakes */}
      {flakes.map((f, idx) => (
        <circle
          key={idx}
          cx={f.x}
          cy={f.y}
          r={f.r}
          fill="#F8FAFC"
          className={animateAmbient ? 'sb-twinkle' : undefined}
          style={animateAmbient ? { animationDelay: f.d } : { opacity: 0.6 }}
        />
      ))}
    </g>
  );
});
