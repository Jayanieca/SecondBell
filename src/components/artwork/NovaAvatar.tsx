import type { HTMLAttributes } from 'react';

interface NovaAvatarProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  thinking?: boolean;
  online?: boolean;
}

export function NovaAvatar({
  size = 'md',
  thinking = false,
  className = '',
  ...props
}: NovaAvatarProps) {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${sizeMap[size]} ${className}`}
      {...props}
    >
      {/* Subtle Orbital Ring */}
      <div
        className={`absolute inset-0 rounded-full border border-[#22D3EE]/35 bg-[#8B5CF6]/10 ${
          thinking ? 'animate-spin' : ''
        }`}
        style={{ animationDuration: '2.2s' }}
      />

      <svg
        viewBox="0 0 64 64"
        className="relative z-10 h-full w-full"
        aria-label="NOVA AI Mentor companion"
      >
        <defs>
          <linearGradient id="nova-body-v2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#64F4C3" />
          </linearGradient>
          <linearGradient id="nova-visor-v2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#64F4C3" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>

        <circle cx="32" cy="32" r="22" fill="#070B16" stroke="url(#nova-body-v2)" strokeWidth="2.2" />
        <circle cx="32" cy="32" r="17" fill="#0F172A" />

        {/* Visor */}
        <rect x="19" y="22" width="26" height="14" rx="7" fill="url(#nova-visor-v2)" opacity="0.22" />

        {/* Expressive Eyes */}
        <g className="sb-char-blink">
          <circle cx="27" cy="29" r="2.8" fill="#64F4C3" />
          <circle cx="37" cy="29" r="2.8" fill="#64F4C3" />
          <circle cx="28" cy="28" r="1" fill="#F8FAFC" />
          <circle cx="38" cy="28" r="1" fill="#F8FAFC" />
        </g>

        {/* Antenna */}
        <line x1="32" y1="10" x2="32" y2="5" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="4" r="2" fill="#64F4C3" />

        {/* Smile */}
        <path
          d="M28.5 37.5 Q32 40 35.5 37.5"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
