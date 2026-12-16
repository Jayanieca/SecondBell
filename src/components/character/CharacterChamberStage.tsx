import { useRef, type TouchEvent } from 'react';
import { motion } from 'motion/react';
import { Eye, Maximize2, RefreshCw, Repeat, ZoomIn, ZoomOut } from 'lucide-react';
import {
  CharacterPortrait,
  type CharacterAnimationState,
  type CharacterAppearance,
  type CharacterCameraFocus,
  type CharacterPose,
} from '../artwork/CharacterPortrait';

interface CharacterChamberStageProps {
  profile: CharacterAppearance;
  playerName: string;
  archetypeName: string;
  accentColor: string;
  pose: CharacterPose;
  onTogglePose: () => void;
  animationState: CharacterAnimationState;
  onChangeAnimationState: (state: CharacterAnimationState) => void;
  cameraFocus: CharacterCameraFocus;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetCamera: () => void;
  reducedMotion?: boolean;
  pulseKey?: number;
  dimmedForReveal?: boolean;
  previewingLockedName?: string | null;
  onClearLockedPreview?: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  compactMobile?: boolean;
}

const ANIMATION_STATES: Array<{ id: CharacterAnimationState; label: string }> = [
  { id: 'idle', label: 'Idle' },
  { id: 'walking', label: 'Walk' },
  { id: 'coding', label: 'Code' },
  { id: 'thinking', label: 'Think' },
  { id: 'reading', label: 'Read' },
  { id: 'celebrating', label: 'Celebrate' },
  { id: 'bossChallenge', label: 'Boss' },
];

export function CharacterChamberBackdrop({
  accentColor,
  dimmed = false,
  reducedMotion = false,
}: {
  accentColor: string;
  dimmed?: boolean;
  reducedMotion?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040814]"
    >
      {/* Atmospheric Chamber Radial Glow */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          opacity: dimmed ? 0.42 : 0.92,
          background: `radial-gradient(ellipse 68% 60% at 50% 42%, ${accentColor}22 0%, rgba(19, 27, 66, 0.55) 45%, #040814 82%)`,
        }}
      />

      {/* Volumetric Spotlight Cone onto Pedestal */}
      <div
        className="absolute top-0 left-1/2 h-[78vh] w-[520px] -translate-x-1/2 blur-[48px] transition-all duration-700"
        style={{
          opacity: dimmed ? 0.45 : 0.24,
          background: `conic-gradient(from 180deg at 50% 0%, transparent 152deg, ${accentColor}66 180deg, transparent 208deg)`,
        }}
      />

      {/* Distant Floating Chamber Monoliths & Orbital Rings */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          dimmed ? 'opacity-25' : 'opacity-65'
        }`}
      >
        {/* Distant Silhouetted Floating Monoliths */}
        <g opacity="0.55" fill="#0B132B">
          <path d="M120 320 L165 270 L204 332 L182 430 L144 452 L116 392 Z" />
          <path d="M1260 280 L1315 225 L1362 292 L1338 408 L1288 430 L1256 364 Z" />
          <path d="M240 620 L276 588 L308 628 L290 688 L254 696 Z" />
          <path d="M1160 610 L1198 576 L1234 618 L1212 686 L1176 694 Z" />
        </g>

        {/* Subtle Chamber Halo Rings behind Centre Stage */}
        <circle
          cx="720"
          cy="430"
          r="270"
          fill="none"
          stroke={accentColor}
          strokeOpacity="0.14"
          strokeWidth="1.2"
          strokeDasharray="6 10"
        />
        <circle
          cx="720"
          cy="430"
          r="345"
          fill="none"
          stroke="#22D3EE"
          strokeOpacity="0.09"
          strokeWidth="1"
        />
      </svg>

      {/* Subtle Floating Energy Spores */}
      {!reducedMotion && (
        <div className="absolute inset-0">
          {[
            { left: '18%', top: '28%', size: 4, delay: '0s' },
            { left: '34%', top: '66%', size: 3, delay: '1.1s' },
            { left: '66%', top: '24%', size: 4, delay: '0.6s' },
            { left: '81%', top: '58%', size: 3, delay: '1.8s' },
            { left: '46%', top: '18%', size: 3, delay: '2.2s' },
            { left: '54%', top: '76%', size: 4, delay: '0.9s' },
          ].map((mote, idx) => (
            <span
              key={idx}
              className="sb-float-mid absolute rounded-full opacity-55"
              style={{
                left: mote.left,
                top: mote.top,
                width: mote.size,
                height: mote.size,
                backgroundColor: idx % 2 === 0 ? accentColor : '#22D3EE',
                boxShadow: `0 0 10px ${accentColor}`,
                animationDelay: mote.delay,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CharacterChamberStage({
  profile,
  playerName,
  archetypeName,
  accentColor,
  pose,
  onTogglePose,
  animationState,
  onChangeAnimationState,
  cameraFocus,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetCamera,
  reducedMotion = false,
  pulseKey = 0,
  dimmedForReveal = false,
  previewingLockedName = null,
  onClearLockedPreview,
  onSwipeLeft,
  onSwipeRight,
  compactMobile = false,
}: CharacterChamberStageProps) {
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) onSwipeLeft?.();
    else onSwipeRight?.();
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative flex w-full flex-col items-center justify-between select-none ${
        compactMobile ? 'min-h-[225px] py-1.5 sm:min-h-[300px] sm:py-2' : 'min-h-[42dvh] py-2 lg:min-h-[64vh] lg:py-4'
      }`}
    >
      {/* Live Player Nameplate & Archetype Label floating above Character */}
      <div className="relative z-20 flex flex-col items-center text-center">
        {previewingLockedName && (
          <div className="mb-2 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-[#FBBF24]/50 bg-[#1B160B]/85 px-3 py-1 text-xs text-[#FDE68A]">
            <Eye className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
            <span>Previewing locked item: {previewingLockedName}</span>
            {onClearLockedPreview && (
              <button
                type="button"
                onClick={onClearLockedPreview}
                className="ml-1 font-semibold underline hover:text-white"
              >
                Exit Preview
              </button>
            )}
          </div>
        )}

        <span
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em]"
          style={{ color: accentColor }}
        >
          {archetypeName}
        </span>

        <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#F8FAFC] sm:text-2xl">
          {playerName.trim() || 'Explorer'}
        </h2>
      </div>

      {/* Central Character Viewport (55-70% height hero presence) */}
      <div
        className={`relative z-10 flex w-full flex-1 items-center justify-center overflow-hidden ${
          compactMobile
            ? 'max-h-[205px] min-h-[175px] sm:max-h-[270px]'
            : 'max-h-[36dvh] min-h-[235px] sm:max-h-[52vh] sm:min-h-[320px]'
        }`}
      >
        {/* Subtle Rim Glow Behind Character */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[54px] transition-colors duration-500 sm:h-64 sm:w-64"
          style={{
            opacity: dimmedForReveal ? 0.55 : 0.28,
            background: `radial-gradient(circle, ${accentColor} 0%, transparent 72%)`,
          }}
        />

        <motion.div
          key={pulseKey}
          initial={reducedMotion ? false : { scale: 0.96, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`relative z-10 flex items-center justify-center ${
            compactMobile
              ? 'h-[190px] w-[136px] sm:h-[250px] sm:w-[170px]'
              : 'h-[240px] w-[166px] sm:h-[380px] sm:w-[260px] lg:h-[430px] lg:w-[290px]'
          }`}
        >
          <CharacterPortrait
            profile={profile}
            variant="full"
            pose={pose}
            animationState={animationState}
            cameraFocus={cameraFocus}
            zoom={zoom}
            animated={!reducedMotion}
            className="h-full w-full drop-shadow-[0_24px_34px_rgba(3,6,15,0.88)]"
            label={`${playerName || 'Explorer'} character stage preview`}
          />
        </motion.div>
      </div>

      {/* Illuminated Circular Holographic Platform */}
      <div className="relative z-10 -mt-4 flex flex-col items-center sm:-mt-5">
        <div
          className={`relative h-6 rounded-[50%] border transition-all duration-500 sm:h-7 ${
            compactMobile ? 'w-48 sm:w-64' : 'w-52 sm:w-80'
          }`}
          style={{
            borderColor: `${accentColor}88`,
            background: `radial-gradient(ellipse at center, ${accentColor}38 0%, rgba(11,18,34,0.88) 72%)`,
            boxShadow: `0 0 36px ${accentColor}44, inset 0 0 18px ${accentColor}26`,
          }}
        >
          <div
            className="absolute inset-x-6 inset-y-1.5 rounded-[50%] border border-dashed opacity-65"
            style={{ borderColor: accentColor }}
          />
        </div>
        <div
          className="mt-1 h-2.5 w-40 rounded-full blur-md transition-colors duration-500 sm:w-44"
          style={{ backgroundColor: `${accentColor}33` }}
        />
      </div>

      {/* Subtle Camera, Pose & Animation Controls */}
      {!dimmedForReveal && (
        <div className="relative z-20 mt-2.5 flex flex-wrap items-center justify-center gap-1.5 px-2 sm:mt-3">
          <div className="flex items-center gap-1 rounded-xl border border-[#A8B3CF]/18 bg-[#080E1E]/75 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={onZoomOut}
              aria-label="Zoom out character"
              title="Zoom out"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#A8B3CF] transition-colors hover:bg-[#17223B] hover:text-[#F8FAFC] sm:h-8 sm:w-8"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              aria-label="Zoom in character"
              title="Zoom in"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#A8B3CF] transition-colors hover:bg-[#17223B] hover:text-[#F8FAFC] sm:h-8 sm:w-8"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetCamera}
              aria-label="Reset camera framing"
              title="Reset camera"
              className="inline-flex h-10 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium whitespace-nowrap text-[#A8B3CF] transition-colors hover:bg-[#17223B] hover:text-[#F8FAFC] sm:h-8 sm:px-2"
            >
              {cameraFocus !== 'full' || zoom !== 1 ? (
                <Maximize2 className="h-3 w-3 text-[#64F4C3]" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">Reset View</span>
            </button>
            <span className="h-4 w-px bg-[#A8B3CF]/15" aria-hidden="true" />
            <button
              type="button"
              onClick={onTogglePose}
              aria-label="Switch character pose"
              title="Switch illustrated pose"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium whitespace-nowrap text-[#F8FAFC] transition-colors hover:bg-[#17223B] sm:h-8"
            >
              <Repeat className="h-3 w-3 text-[#22D3EE]" />
              <span>{pose === 'front' ? 'Front Pose' : '3/4 Stance'}</span>
            </button>
          </div>

          {!compactMobile && (
            <div
              className="hidden items-center gap-0.5 rounded-xl border border-[#A8B3CF]/16 bg-[#080E1E]/75 p-1 backdrop-blur-md xl:flex"
              role="group"
              aria-label="Preview character animation state"
            >
              {ANIMATION_STATES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChangeAnimationState(st.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    animationState === st.id
                      ? 'bg-[#172545] text-[#64F4C3]'
                      : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
