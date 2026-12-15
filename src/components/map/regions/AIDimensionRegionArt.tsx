import { memo, useId } from 'react';
import type { RegionArtProps } from './RegionArtShared';

export const AIDimensionRegionArt = memo(function AIDimensionRegionArt({
  animateAmbient,
  lowPerformanceMode,
}: RegionArtProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`a-sky-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#09061C" />
          <stop offset="50%" stopColor="#1B1040" />
          <stop offset="100%" stopColor="#0F173A" />
        </linearGradient>
        <radialGradient id={`a-neb-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C084FC" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#22D3EE" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#09061C" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#a-sky-${uid})`} />
      <ellipse cx="640" cy="360" rx="520" ry="290" fill={`url(#a-neb-${uid})`} />

      {/* Ringed Orbiting Planet */}
      <g transform="translate(990 120)" opacity="0.82">
        <circle cx="0" cy="0" r="38" fill="#6D28D9" stroke="#DDD6FE" strokeWidth="1.5" />
        <ellipse cx="0" cy="0" rx="72" ry="18" fill="none" stroke="#22D3EE" strokeWidth="2.4" transform="rotate(-16)" />
      </g>

      {/* Subtle Tensor Coordinate Grid */}
      {!lowPerformanceMode && (
        <g stroke="#8B5CF6" strokeOpacity="0.1" strokeWidth="1">
          {[160, 320, 480, 640, 800, 960, 1120].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="720" />
          ))}
          {[140, 280, 420, 560].map((y) => (
            <line key={y} x1="0" y1={y} x2="1280" y2={y} />
          ))}
        </g>
      )}

      {/* Floating Geometric Shards */}
      <g className={animateAmbient ? 'sb-float-slow' : undefined} opacity="0.45">
        <polygon points="335,130 365,95 390,135 360,165" fill="#4C1D95" stroke="#C084FC" />
        <polygon points="645,585 675,555 700,595 670,625" fill="#312E81" stroke="#22D3EE" />
        <polygon points="940,390 965,360 985,398 960,425" fill="#4C1D95" stroke="#F472B6" />
      </g>

      {/* Neural Synapse Background Web */}
      <g stroke="#22D3EE" strokeOpacity="0.16" strokeWidth="1.5">
        <line x1="165" y1="170" x2="495" y2="305" />
        <line x1="165" y1="365" x2="495" y2="305" />
        <line x1="165" y1="565" x2="495" y2="305" />
        <line x1="495" y1="305" x2="800" y2="225" />
        <line x1="495" y1="305" x2="790" y2="525" />
      </g>
    </g>
  );
});
