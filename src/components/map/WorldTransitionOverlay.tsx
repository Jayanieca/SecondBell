import { useEffect } from 'react';
import { WORLD_THEMES } from '../../data/worldMetadata';

interface WorldTransitionOverlayProps {
  worldIndex: number | null;
  reducedMotion?: boolean;
  instantTravel?: boolean;
  onComplete: () => void;
}

export function WorldTransitionOverlay({
  worldIndex,
  reducedMotion = false,
  instantTravel = false,
  onComplete,
}: WorldTransitionOverlayProps) {
  useEffect(() => {
    if (worldIndex === null) return;
    if (reducedMotion || instantTravel) {
      onComplete();
      return;
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onComplete();
    };
    window.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(onComplete, 760);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [worldIndex, reducedMotion, instantTravel, onComplete]);

  if (worldIndex === null || reducedMotion || instantTravel) return null;

  const theme = WORLD_THEMES[worldIndex] ?? WORLD_THEMES[0];

  const backdropGradient =
    worldIndex === 0
      ? 'radial-gradient(circle at 50% 50%, rgba(16,185,129,0.28), rgba(6,10,20,0.96) 72%)'
      : worldIndex === 1
      ? 'radial-gradient(circle at 50% 45%, rgba(125,211,252,0.28), rgba(7,13,33,0.96) 72%)'
      : worldIndex === 2
      ? 'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.26), rgba(20,12,23,0.96) 72%)'
      : worldIndex === 3
      ? 'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.28), rgba(6,10,26,0.96) 72%)'
      : worldIndex === 4
      ? 'radial-gradient(circle at 50% 50%, rgba(192,132,252,0.32), rgba(9,6,28,0.96) 72%)'
      : 'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.34), rgba(9,16,38,0.96) 72%)';

  return (
    <div
      role="dialog"
      aria-label={`Entering ${theme.name}`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md"
      style={{ background: backdropGradient }}
    >
      <div className="relative flex flex-col items-center px-6 text-center">
        {/* Themed Portal Crest */}
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke={theme.palette.primary}
            strokeWidth="2.5"
            strokeDasharray="10 6"
          />
          <circle
            cx="60"
            cy="60"
            r="34"
            fill={theme.palette.deckMid}
            stroke={theme.palette.secondary}
            strokeWidth="2"
          />
          {worldIndex === 2 ? (
            <g className="sb-gear-spin" stroke={theme.palette.primary} strokeWidth="2.5">
              <line x1="34" y1="60" x2="86" y2="60" />
              <line x1="60" y1="34" x2="60" y2="86" />
            </g>
          ) : (
            <polygon
              points="60,34 80,60 60,86 40,60"
              fill={theme.palette.primary}
              fillOpacity="0.82"
            />
          )}
        </svg>

        <div
          className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.22em]"
          style={{ color: theme.palette.primary }}
        >
          World 0{worldIndex + 1} · {theme.subtitle}
        </div>
        <h2 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
          {theme.name}
        </h2>

        <button
          type="button"
          onClick={onComplete}
          className="mt-6 rounded-xl border border-[#A8B3CF]/30 bg-[#080D1A]/85 px-4 py-1.5 font-mono text-xs text-[#A8B3CF] hover:border-[#64F4C3] hover:text-[#F8FAFC]"
        >
          Skip Transition (Esc)
        </button>
      </div>
    </div>
  );
}
