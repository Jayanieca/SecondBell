import { memo, useId } from 'react';
import type { RegionArtProps } from './RegionArtShared';

export const KingdomRegionArt = memo(function KingdomRegionArt({
  animateAmbient,
  lowPerformanceMode,
}: RegionArtProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`k-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#140C17" />
          <stop offset="55%" stopColor="#26181A" />
          <stop offset="100%" stopColor="#1A1524" />
        </linearGradient>
        <radialGradient id={`k-forge-${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#k-sky-${uid})`} />
      <ellipse cx="640" cy="360" rx="580" ry="300" fill={`url(#k-forge-${uid})`} />

      {/* Castle Battlements & Brass Aqueduct Horizon */}
      <path
        d="M0 240 H140 V190 H190 V240 H360 V165 H430 V240 H620 V210 H720 V240 H940 V150 H1020 V240 H1280 V720 H0 Z"
        fill="#1F161D"
        stroke="#D97706"
        strokeOpacity="0.2"
      />

      {/* Copper Circuit Traces Embedded in Stone Floor */}
      <g fill="none" stroke="#FBBF24" strokeOpacity="0.24" strokeWidth="2.5">
        <path d="M90 180 H380 L430 230 H740" />
        <path d="M90 375 H980 L1035 320 H1180" />
        <path d="M205 575 H620 L690 505 H960" />
      </g>

      {/* Large Clockwork Gears */}
      {[
        { x: 350, y: 155, r: 44 },
        { x: 740, y: 515, r: 54 },
        { x: 1090, y: 470, r: 38 },
      ].map((g, idx) => (
        <g key={idx} transform={`translate(${g.x} ${g.y})`} opacity="0.32">
          <circle cx="0" cy="0" r={g.r} fill="none" stroke="#FBBF24" strokeWidth="5" strokeDasharray="10 8" />
          <circle cx="0" cy="0" r={g.r * 0.52} fill="none" stroke="#D97706" strokeWidth="3" />
          <g className={animateAmbient ? 'sb-gear-spin' : undefined} stroke="#FBBF24" strokeWidth="3">
            <line x1={-g.r} y1="0" x2={g.r} y2="0" />
            <line x1="0" y1={-g.r} x2="0" y2={g.r} />
          </g>
        </g>
      ))}

      {/* Steam Vents */}
      {!lowPerformanceMode && (
        <g className={animateAmbient ? 'sb-cloud-drift' : undefined} opacity="0.16">
          <ellipse cx="420" cy="495" rx="75" ry="20" fill="#FDE68A" />
          <ellipse cx="890" cy="285" rx="85" ry="22" fill="#CBD5E1" />
        </g>
      )}
    </g>
  );
});
