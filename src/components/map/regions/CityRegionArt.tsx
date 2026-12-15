import { memo, useId } from 'react';
import type { RegionArtProps } from './RegionArtShared';

export const CityRegionArt = memo(function CityRegionArt({
  animateAmbient,
  lowPerformanceMode,
}: RegionArtProps) {
  const uid = useId().replace(/:/g, '');

  const towers = [
    { x: 40, w: 72, h: 310, c: '#38BDF8' },
    { x: 135, w: 86, h: 390, c: '#8B5CF6' },
    { x: 255, w: 68, h: 270, c: '#38BDF8' },
    { x: 365, w: 94, h: 430, c: '#FB7185' },
    { x: 540, w: 82, h: 350, c: '#38BDF8' },
    { x: 685, w: 96, h: 460, c: '#64F4C3' },
    { x: 855, w: 84, h: 380, c: '#8B5CF6' },
    { x: 985, w: 102, h: 440, c: '#38BDF8' },
    { x: 1125, w: 95, h: 360, c: '#FB7185' },
  ];

  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={`c-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#060A1A" />
          <stop offset="60%" stopColor="#0D193A" />
          <stop offset="100%" stopColor="#121C42" />
        </linearGradient>
      </defs>

      <rect width="1280" height="720" fill={`url(#c-sky-${uid})`} />

      {/* Neon Skyscraper Skyline Silhouettes */}
      {towers.map((t, idx) => (
        <g key={idx} opacity="0.48">
          <rect
            x={t.x}
            y={720 - t.h}
            width={t.w}
            height={t.h}
            fill="#0A132B"
            stroke={t.c}
            strokeWidth="1.4"
            strokeOpacity="0.42"
          />
          {!lowPerformanceMode && (
            <>
              <rect x={t.x + 14} y={720 - t.h + 24} width={t.w - 28} height="4" fill={t.c} opacity="0.55" />
              <rect x={t.x + 14} y={720 - t.h + 46} width={t.w - 28} height="4" fill={t.c} opacity="0.35" />
            </>
          )}
        </g>
      ))}

      {/* Elevated Transit Skyways & Moving Shuttle Pulses */}
      <g fill="none">
        <path d="M0 295 H1280" stroke="#1E3A8A" strokeWidth="6" opacity="0.5" />
        <path
          d="M0 295 H1280"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeDasharray={animateAmbient ? '18 28' : undefined}
          className={animateAmbient ? 'sb-path-flow' : undefined}
          opacity="0.7"
        />
        <path d="M0 510 H1280" stroke="#1E293B" strokeWidth="5" opacity="0.5" />
        <path
          d="M0 510 H1280"
          stroke="#FB7185"
          strokeWidth="2"
          strokeDasharray={animateAmbient ? '14 34' : undefined}
          className={animateAmbient ? 'sb-path-flow' : undefined}
          opacity="0.6"
        />
      </g>

      {/* Harbour Reflection Strip along Bottom */}
      <rect x="0" y="655" width="1280" height="65" fill="#07152E" opacity="0.82" />
    </g>
  );
});
