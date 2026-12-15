export function BellLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle aura */}
      <circle cx="20" cy="20" r="17" fill="url(#bell-glow)" opacity="0.28" />

      {/* Outer orbital ring accent */}
      <path
        d="M8.5 23.5A13 13 0 0 1 28.5 9.8"
        stroke="#22D3EE"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="2.5 3.5"
      />

      {/* Bell silhouette */}
      <path
        d="M9 27L12.5 22V16C12.5 11.86 15.86 8.5 20 8.5C24.14 8.5 27.5 11.86 27.5 16V22L31 27H9Z"
        fill="#0D162C"
        stroke="url(#bell-stroke)"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />

      {/* Inner metallic highlight */}
      <path
        d="M15.4 16.2C15.4 13.7 17.2 11.8 19.6 11.4"
        stroke="#F8FAFC"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Bell crown & clapper */}
      <path
        d="M20 5V8.5M16.5 30.5C17.4 32.3 22.6 32.3 23.5 30.5"
        stroke="#64F4C3"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Digital constellation sparks */}
      <rect x="6.5" y="13.5" width="2.8" height="2.8" rx="0.7" fill="#22D3EE" />
      <rect x="10.2" y="9.2" width="2.2" height="2.2" rx="0.6" fill="#8B5CF6" />
      <rect x="29.2" y="21" width="2.8" height="2.8" rx="0.7" fill="#64F4C3" />

      {/* Celestial four-point spark */}
      <path
        d="M31 5L32.1 8.4L35.5 9.5L32.1 10.6L31 14L29.9 10.6L26.5 9.5L29.9 8.4L31 5Z"
        fill="#FBBF24"
      />

      <defs>
        <radialGradient
          id="bell-glow"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(20 20) scale(17)"
        >
          <stop stopColor="#64F4C3" />
          <stop offset="1" stopColor="#060A14" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="bell-stroke"
          x1="9"
          y1="8.5"
          x2="31"
          y2="27"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#64F4C3" />
          <stop offset="0.52" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

