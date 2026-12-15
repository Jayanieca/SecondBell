import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from './CharacterPortrait';

interface HeroFantasySceneProps {
  user: UserProfile;
}

/**
 * Compact standalone fantasy-tech vista card artwork (kept crisp for embedded previews).
 * On the main LandingPage, CinematicBackground provides the full-viewport 6-layer interactive environment.
 */
export function HeroFantasyScene({ user }: HeroFantasySceneProps) {
  const reducedMotion = user.preferences.reducedMotion;

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <svg
        viewBox="0 0 800 560"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Atmospheric fantasy-tech horizon showing floating skill islands, distant citadel, illuminated pathway, and player explorer"
      >
        <defs>
          <linearGradient id="hero-sky-v3" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#050914" />
            <stop offset="50%" stopColor="#0E1733" />
            <stop offset="100%" stopColor="#1B1A48" />
          </linearGradient>

          <linearGradient id="hero-aurora-v3" x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0%" stopColor="#64F4C3" stopOpacity="0" />
            <stop offset="38%" stopColor="#64F4C3" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#22D3EE" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="hero-moon-v3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#22D3EE" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#050914" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="hero-bridge-v3" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#64F4C3" />
            <stop offset="52%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        <rect width="800" height="560" fill="url(#hero-sky-v3)" />

        <path
          d="M-40 175 Q180 112 390 164 T840 118 L840 218 Q620 250 400 205 T-40 235 Z"
          fill="url(#hero-aurora-v3)"
          className={reducedMotion ? undefined : 'sb-aurora-drift'}
        />

        <circle cx="585" cy="142" r="200" fill="url(#hero-moon-v3)" />
        <circle cx="585" cy="142" r="52" fill="#FEF9E7" opacity="0.95" />

        <path
          d="M-30 430 C80 390, 175 350, 290 315 C410 278, 510 345, 620 295 C710 255, 775 280, 840 315 L840 560 L-30 560 Z"
          fill="#0F1836"
        />

        <g className={reducedMotion ? undefined : 'sb-float-slow'}>
          <path d="M90 275 Q150 258 214 275 L192 325 L146 346 L112 316 Z" fill="#111C3A" />
          <path d="M84 275 Q150 256 220 275 L202 287 L102 287 Z" fill="#176559" />
          <path d="M142 292 V352 H158 V292 Z" fill="#22D3EE" opacity="0.72" />
        </g>

        <g transform="translate(460, 185)">
          <path d="M18 196 L48 134 L182 132 L212 196 Z" fill="#0B1124" />
          <rect x="86" y="34" width="36" height="106" fill="#131E40" />
          <path d="M80 34 L104 -18 L128 34 Z" fill="#1E2E5E" />
          <rect x="99" y="54" width="10" height="16" rx="4" fill="#FBBF24" />
          <path d="M92 140 V114 A12 12 0 0 1 116 114 V140 Z" fill="#FEF3C7" />
        </g>

        <path
          d="M276 462 C360 442, 422 414, 480 392 C522 376, 548 360, 565 344"
          fill="none"
          stroke="url(#hero-bridge-v3)"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M276 462 C360 442, 422 414, 480 392 C522 376, 548 360, 565 344"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="1.8"
          strokeDasharray="6 10"
          className={reducedMotion ? undefined : 'sb-path-flow'}
        />

        <path d="M156 456 Q280 434 406 456 L362 544 L190 526 Z" fill="#0E1730" />
        <path d="M156 456 Q280 434 406 456" fill="none" stroke="#64F4C3" strokeWidth="1.8" opacity="0.85" />

        <g transform="translate(230 338) scale(1.06)">
          <PersonGraphic profile={user} animated={!reducedMotion} />
        </g>
      </svg>
    </div>
  );
}
