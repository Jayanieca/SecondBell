import type { HTMLAttributes } from 'react';

interface NovaAvatarProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  thinking?: boolean;
  online?: boolean;
}

export function NovaAvatar({
  size = 'md',
  thinking = false,
  online = true,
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
      {/* Outer Floating Energy Ring */}
      <div
        className={`absolute inset-0 rounded-full border border-[#22D3EE]/40 bg-[#8B5CF6]/15 ${
          thinking ? 'animate-spin' : 'sb-float-slow'
        }`}
        style={{ animationDuration: thinking ? '2s' : '4s' }}
      />
      <div className="absolute -inset-1 rounded-full border border-[#64F4C3]/25 opacity-75 sb-twinkle" />

      {/* NOVA Robotic Core SVG */}
      <svg
        viewBox="0 0 64 64"
        className={`relative z-10 w-full h-full drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] ${
          thinking ? 'animate-pulse' : ''
        }`}
        aria-label="NOVA AI Mentor companion"
      >
        <defs>
          <linearGradient id="nova-body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#64F4C3" />
          </linearGradient>
          <linearGradient id="nova-visor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#64F4C3" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>

        {/* Floating Pod Outer Hull */}
        <circle cx="32" cy="32" r="22" fill="#080D1A" stroke="url(#nova-body)" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="17" fill="#10182B" opacity="0.85" />

        {/* Energy Core / Visor */}
        <ellipse cx="32" cy="30" rx="11" ry="7" fill="url(#nova-visor)" opacity="0.3" />

        {/* Expressive Digital Eyes */}
        <g className="sb-char-blink">
          <circle cx="27" cy="29" r="3" fill="#64F4C3" />
          <circle cx="37" cy="29" r="3" fill="#64F4C3" />
          <circle cx="28" cy="28" r="1" fill="#F8FAFC" />
          <circle cx="38" cy="28" r="1" fill="#F8FAFC" />
        </g>

        {/* Antenna / Data Spark */}
        <line x1="32" y1="10" x2="32" y2="4" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="3" r="2.5" fill="#64F4C3" className="sb-twinkle" />

        {/* Smile / Neural Indicator */}
        <path
          d="M29 36 Q32 39 35 36"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Online Indicator Badge */}
      {online && (
        <span
          className="absolute right-0 bottom-0 z-20 h-3 w-3 rounded-full border-2 border-[#080D1A] bg-[#64F4C3]"
          title="NOVA online"
        />
      )}
    </div>
  );
}
