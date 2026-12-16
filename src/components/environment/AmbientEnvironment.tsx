import { memo, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { VisualModeMeta } from '../../utils/visualModes';

interface AmbientEnvironmentProps {
  mode: VisualModeMeta;
  worldAccent?: string;
  worldSecondary?: string;
  reducedMotion: boolean;
  lowPerformanceMode?: boolean;
}

const CONSTELLATION_NODES = [
  { cx: 140, cy: 110, r: 1.5 },
  { cx: 290, cy: 165, r: 2 },
  { cx: 470, cy: 90, r: 1.4 },
  { cx: 680, cy: 140, r: 1.8 },
  { cx: 880, cy: 85, r: 1.5 },
  { cx: 1120, cy: 175, r: 2.1 },
  { cx: 1290, cy: 115, r: 1.6 },
  { cx: 220, cy: 380, r: 1.4 },
  { cx: 540, cy: 420, r: 1.7 },
  { cx: 960, cy: 360, r: 1.5 },
  { cx: 1220, cy: 460, r: 1.9 },
];

export const AmbientEnvironment = memo(function AmbientEnvironment({
  mode,
  worldAccent,
  worldSecondary,
  reducedMotion,
  lowPerformanceMode = false,
}: AmbientEnvironmentProps) {
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const primary = worldAccent ?? mode.accent;
  const secondary = worldSecondary ?? mode.secondaryAccent;

  const isQuietMode = mode.id === 'focus' || mode.id === 'developer' || mode.id === 'portfolio';
  const pauseLoops = reducedMotion || lowPerformanceMode || isQuietMode || tabHidden;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        backgroundColor: mode.canvasBg,
        transition: 'background-color 450ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Subtle architectural coordinate grid for studio, developer & portfolio modes */}
      {(mode.id === 'developer' || mode.id === 'character-studio' || mode.id === 'portfolio') && (
        <div
          className="absolute inset-0"
          style={{
            opacity: mode.id === 'portfolio' ? 0.035 : 0.055,
            backgroundImage: `linear-gradient(to right, rgba(168,179,207,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,179,207,0.35) 1px, transparent 1px)`,
            backgroundSize: mode.id === 'developer' ? '40px 40px' : '64px 64px',
          }}
        />
      )}

      {/* Primary atmospheric radial light (soft multi-stop gradient avoids heavy GPU blur fill-rate) */}
      <motion.div
        animate={
          pauseLoops
            ? { opacity: mode.ambientOpacity * 0.45 }
            : {
                opacity: [mode.ambientOpacity * 0.45, mode.ambientOpacity * 0.65, mode.ambientOpacity * 0.45],
                scale: [1, 1.06, 1],
              }
        }
        transition={pauseLoops ? { duration: 0.2 } : { duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="will-change-transform absolute -top-[28%] left-[6%] h-[72vh] w-[72vw] rounded-full"
        style={{
          background: `radial-gradient(circle, ${primary}22 0%, ${primary}12 34%, ${primary}05 60%, transparent 74%)`,
        }}
      />

      {/* Secondary horizon glow */}
      <motion.div
        animate={
          pauseLoops
            ? { opacity: mode.ambientOpacity * 0.35 }
            : {
                opacity: [mode.ambientOpacity * 0.3, mode.ambientOpacity * 0.5, mode.ambientOpacity * 0.3],
                x: [0, -24, 0],
              }
        }
        transition={pauseLoops ? { duration: 0.2 } : { duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="will-change-transform absolute -bottom-[24%] right-[0%] h-[68vh] w-[66vw] rounded-full"
        style={{
          background: `radial-gradient(circle, ${secondary}1E 0%, ${secondary}0E 36%, ${secondary}04 62%, transparent 76%)`,
        }}
      />

      {/* Cinematic & Adventure Constellation Layer */}
      {(mode.id === 'cinematic' || mode.id === 'adventure' || mode.id === 'challenge') && (
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          style={{ opacity: mode.id === 'challenge' ? 0.35 : 0.48 }}
        >
          <defs>
            <linearGradient id="amb-arc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={primary} stopOpacity="0" />
              <stop offset="50%" stopColor={primary} stopOpacity="0.32" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle orbital horizon rings */}
          <ellipse
            cx="720"
            cy="920"
            rx="820"
            ry="320"
            fill="none"
            stroke="url(#amb-arc)"
            strokeWidth="1"
          />
          <ellipse
            cx="720"
            cy="960"
            rx="620"
            ry="240"
            fill="none"
            stroke={secondary}
            strokeOpacity="0.14"
            strokeWidth="1"
            strokeDasharray="4 10"
          />

          {/* Constellation points */}
          {CONSTELLATION_NODES.map((node, idx) => (
            <circle
              key={idx}
              cx={node.cx}
              cy={node.cy}
              r={node.r}
              fill={idx % 3 === 0 ? primary : '#F8FAFC'}
              className={!reducedMotion && !lowPerformanceMode && idx % 2 === 0 ? 'sb-twinkle' : undefined}
              style={{ animationDelay: `${idx * 0.4}s` }}
            />
          ))}
        </svg>
      )}

      {/* Challenge Mode Arena Spotlight */}
      {mode.id === 'challenge' && (
        <div
          className="absolute inset-x-0 top-0 h-[420px]"
          style={{
            background: `radial-gradient(ellipse 65% 55% at 50% 0%, ${primary}1F 0%, transparent 75%)`,
          }}
        />
      )}

      {/* Character Studio Stage Spotlight */}
      {mode.id === 'character-studio' && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 28% 44%, ${primary}18 0%, transparent 48%)`,
          }}
        />
      )}
    </div>
  );
});

