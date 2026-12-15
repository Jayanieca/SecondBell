export function BellLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle aura */}
      <circle cx="20" cy="20" r="17" fill="url(#bell-glow)" opacity="0.22" />

      {/* Bell silhouette */}
      <path
        d="M9 27L12.5 22V16C12.5 11.86 15.86 8.5 20 8.5C24.14 8.5 27.5 11.86 27.5 16V22L31 27H9Z"
        fill="#10182B"
        stroke="url(#bell-stroke)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Bell crown & clapper */}
      <path
        d="M20 5V8.5M16.5 30.5C17.4 32.3 22.6 32.3 23.5 30.5"
        stroke="#64F4C3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Digital pixel accents rising from bell */}
      <rect x="6" y="13" width="3" height="3" rx="0.6" fill="#22D3EE" />
      <rect x="10" y="9" width="2.5" height="2.5" rx="0.5" fill="#8B5CF6" />
      <rect x="29" y="21" width="3" height="3" rx="0.6" fill="#64F4C3" />

      {/* Magical four-point star spark */}
      <path
        d="M31 5L32.1 8.4L35.5 9.5L32.1 10.6L31 14L29.9 10.6L26.5 9.5L29.9 8.4L31 5Z"
        fill="#FBBF24"
      />

      <defs>
        <radialGradient id="bell-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(20 20) scale(17)">
          <stop stopColor="#64F4C3" />
          <stop offset="1" stopColor="#080D1A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bell-stroke" x1="9" y1="8.5" x2="31" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor="#64F4C3" />
          <stop offset="0.55" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
