import { useId } from 'react';

export type BrandLogoVariant = 'emblem' | 'horizontal' | 'compact';
export type BrandLogoTheme = 'dark' | 'light' | 'monochrome';

export interface BrandLogoProps {
  className?: string;
  emblemClassName?: string;
  variant?: BrandLogoVariant;
  theme?: BrandLogoTheme;
  animated?: boolean;
  reducedMotion?: boolean;
  showTagline?: boolean;
}

export function BrandLogo({
  className = '',
  emblemClassName = 'h-9 w-9',
  variant = 'emblem',
  theme = 'dark',
  animated = false,
  reducedMotion = false,
  showTagline = false,
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const shieldGradId = `sb-shield-${uid}`;
  const goldGradId = `sb-gold-${uid}`;
  const tealGradId = `sb-teal-${uid}`;
  const auraGradId = `sb-aura-${uid}`;

  const isMonochrome = theme === 'monochrome';
  const isLight = theme === 'light';
  const shouldAnimate = animated && !reducedMotion;

  const shieldFill = isMonochrome ? 'none' : isLight ? '#0B1020' : `url(#${shieldGradId})`;
  const goldAccent = isMonochrome ? 'currentColor' : isLight ? '#D49B35' : '#E9B95F';
  const goldStroke = isMonochrome ? 'currentColor' : `url(#${goldGradId})`;
  const tealStroke = isMonochrome ? 'currentColor' : `url(#${tealGradId})`;
  const textPrimary = isMonochrome
    ? 'text-current'
    : isLight
    ? 'text-[#0B1020]'
    : 'text-[#F5F3EC]';
  const textAccent = isMonochrome
    ? 'text-current'
    : isLight
    ? 'text-[#9A6916]'
    : 'text-[#E9B95F]';
  const taglineColor = isMonochrome
    ? 'text-current opacity-75'
    : isLight
    ? 'text-[#3B4563]'
    : 'text-[#A7B0C4]';

  const emblemSvg = (
    <svg
      className={`${emblemClassName} shrink-0 ${shouldAnimate ? 'sb-emblem-signature' : ''}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={shieldGradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#252B52" />
          <stop offset="1" stopColor="#0B1020" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="16" y1="10" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F7DA96" />
          <stop offset="0.5" stopColor="#E9B95F" />
          <stop offset="1" stopColor="#C88D2E" />
        </linearGradient>
        <linearGradient id={tealGradId} x1="20" y1="22" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7AF2E2" />
          <stop offset="1" stopColor="#48D6C5" />
        </linearGradient>
        <radialGradient
          id={auraGradId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(32 28) scale(24)"
        >
          <stop stopColor="#E9B95F" stopOpacity="0.24" />
          <stop offset="0.6" stopColor="#48D6C5" stopOpacity="0.08" />
          <stop offset="1" stopColor="#0B1020" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Shield backdrop */}
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        fill={shieldFill}
        stroke={goldStroke}
        strokeOpacity={isMonochrome ? 1 : 0.48}
        strokeWidth={isMonochrome ? 2 : 1.6}
      />

      {!isMonochrome && <circle cx="32" cy="30" r="24" fill={`url(#${auraGradId})`} />}

      {/* Subtle chime ripple circle (visible when animated) */}
      {shouldAnimate && !isMonochrome && (
        <circle
          cx="32"
          cy="32"
          r="21"
          stroke="#48D6C5"
          strokeWidth="1.2"
          className="sb-signature-ripple"
        />
      )}

      {/* Academy arch frame */}
      {variant !== 'compact' && (
        <path
          d="M15 47V28C15 17.8 22.6 10.5 32 10.5C41.4 10.5 49 17.8 49 28V47"
          stroke={isMonochrome ? 'currentColor' : '#48D6C5'}
          strokeOpacity={isMonochrome ? 0.35 : 0.34}
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeDasharray="3 3"
        />
      )}

      {/* Circuit shoulder traces */}
      {variant !== 'compact' && (
        <g opacity={isMonochrome ? 0.85 : 0.78}>
          <path
            d="M10.5 34H15.5L18 31.5"
            stroke={isMonochrome ? 'currentColor' : '#48D6C5'}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.8" cy="34" r="1.4" fill={isMonochrome ? 'currentColor' : '#48D6C5'} />
          <path
            d="M53.5 34H48.5L46 31.5"
            stroke={isMonochrome ? 'currentColor' : '#48D6C5'}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="54.2" cy="34" r="1.4" fill={isMonochrome ? 'currentColor' : '#48D6C5'} />
        </g>
      )}

      {/* Finial crown + Bell group (gentle chime oscillation when animated) */}
      <g className={shouldAnimate ? 'sb-signature-bell-swing' : undefined}>
        <path d="M32 7.5L33.5 11.2L32 14.5L30.5 11.2L32 7.5Z" fill={goldAccent} />
        <circle
          cx="32"
          cy="15.5"
          r="2"
          fill={isMonochrome ? 'none' : '#0B1020'}
          stroke={goldStroke}
          strokeWidth="1.6"
        />

        <path
          d="M16.5 44.5L21 36.8V27.5C21 21.1 25.9 16.5 32 16.5C38.1 16.5 43 21.1 43 27.5V36.8L47.5 44.5H16.5Z"
          fill={isMonochrome ? 'none' : '#101834'}
          stroke={goldStroke}
          strokeWidth={variant === 'compact' ? '3' : '2.5'}
          strokeLinejoin="round"
          className={shouldAnimate ? 'sb-signature-draw' : undefined}
        />

        {!isMonochrome && (
          <path
            d="M24.8 28.5C24.8 24.4 27.6 21.6 31.4 21.1"
            stroke="#F5F3EC"
            strokeOpacity="0.52"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}

        {/* Ascending pathway inside bell */}
        <path
          d="M25.5 41H30.5V36.8H34.5V32.6H38.5"
          stroke={tealStroke}
          strokeWidth={variant === 'compact' ? '2.8' : '2.3'}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={shouldAnimate ? 'sb-signature-stairs' : undefined}
        />
        <circle cx="38.5" cy="28.2" r="2" fill={goldAccent} />

        {/* Resonance beacon / clapper */}
        <path
          d="M27.4 49.5C28.8 52.2 35.2 52.2 36.6 49.5"
          stroke={tealStroke}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="48.2" r="2.2" fill={goldAccent} />
      </g>
    </svg>
  );

  if (variant === 'emblem' || variant === 'compact') {
    if (className && !emblemClassName.includes('h-')) {
      return (
        <span className={`inline-flex items-center justify-center ${className}`}>
          {emblemSvg}
        </span>
      );
    }
    return (
      <svg
        className={`${className || emblemClassName} shrink-0 ${shouldAnimate ? 'sb-emblem-signature' : ''}`}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        {emblemSvg.props.children}
      </svg>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {emblemSvg}
      <span className={`flex flex-col leading-none ${shouldAnimate ? 'sb-signature-wordmark' : ''}`}>
        <span className={`font-[family-name:var(--font-brand)] text-base font-bold tracking-[0.09em] whitespace-nowrap sm:text-lg ${textPrimary}`}>
          SECOND <span className={textAccent}>BELL</span>
        </span>
        {showTagline && (
          <span className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${taglineColor}`}>
            Level up through skills
          </span>
        )}
      </span>
    </span>
  );
}

export function BellLogo({
  className = 'h-9 w-9',
  animated = false,
  reducedMotion = false,
}: {
  className?: string;
  animated?: boolean;
  reducedMotion?: boolean;
}) {
  return (
    <BrandLogo
      variant="emblem"
      className={className}
      animated={animated}
      reducedMotion={reducedMotion}
    />
  );
}
