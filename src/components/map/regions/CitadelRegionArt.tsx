import { memo, useId } from 'react';
import { roles } from '../../../data/loadCurriculum';
import type { RegionArtProps } from './RegionArtShared';

export const CitadelRegionArt = memo(function CitadelRegionArt({
  animateAmbient,
  lowPerformanceMode,
}: RegionArtProps) {
  const uid = useId().replace(/:/g, '');
  const routeNames = roles;

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`i-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#091026" />
          <stop offset="55%" stopColor="#17244E" />
          <stop offset="100%" stopColor="#1E2B57" />
        </linearGradient>
        <radialGradient id={`i-zenith-${uid}`} cx="78%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#i-sky-${uid})`} />
      <ellipse cx="980" cy="360" rx="500" ry="300" fill={`url(#i-zenith-${uid})`} />

      {/* Six Career Spires Along Citadel Ridge */}
      {routeNames.slice(0, 6).map((roleName, idx) => {
        const sx = 660 + idx * 96;
        const sy = 96;
        return (
          <g key={roleName} transform={`translate(${sx} ${sy})`} opacity="0.62">
            <rect x="-12" y="-32" width="24" height="68" fill="#172554" stroke="#FBBF24" strokeWidth="1.2" />
            <polygon points="-15,-32 0,-56 15,-32" fill="#FBBF24" />
            <path
              d="M0 -56 L18 -50 L0 -44 Z"
              fill="#64F4C3"
              className={animateAmbient ? 'sb-banner-wave' : undefined}
            />
            {!lowPerformanceMode && (
              <text
                x="0"
                y="50"
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="8.5"
                fontFamily="monospace"
              >
                {roleName.split(' ')[0]}
              </text>
            )}
          </g>
        );
      })}

      {/* Grand Terraced Citadel Courtyard */}
      <path
        d="M50 660 Q640 585 1230 660 L1280 720 L0 720 Z"
        fill="#111C3D"
        stroke="#FBBF24"
        strokeOpacity="0.25"
      />
      <ellipse
        cx="1090"
        cy="380"
        rx="135"
        ry="105"
        fill="#1E2D5F"
        fillOpacity="0.45"
        stroke="#FBBF24"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
    </g>
  );
});
