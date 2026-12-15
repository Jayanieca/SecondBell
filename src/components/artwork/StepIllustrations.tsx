export function StepIllustration({ stepIndex }: { stepIndex: number }) {
  switch (stepIndex) {
    case 0:
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="10" y="8" width="100" height="60" rx="14" fill="#080D1A" stroke="#64F4C3" strokeOpacity="0.35" />
          <circle cx="42" cy="36" r="14" fill="#17223B" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="42" cy="31" r="5" fill="#FDE68A" />
          <path d="M32 45C35 39 49 39 52 45" stroke="#64F4C3" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="66" y="24" width="32" height="5" rx="2.5" fill="#8B5CF6" />
          <rect x="66" y="34" width="24" height="5" rx="2.5" fill="#22D3EE" />
          <rect x="66" y="44" width="28" height="5" rx="2.5" fill="#64F4C3" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="10" y="8" width="100" height="60" rx="14" fill="#080D1A" stroke="#22D3EE" strokeOpacity="0.35" />
          <circle cx="60" cy="38" r="20" fill="none" stroke="#17223B" strokeWidth="3" />
          <circle cx="60" cy="38" r="13" fill="none" stroke="#22D3EE" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="60" cy="38" r="5" fill="#64F4C3" />
          <path d="M60 15V23M60 53V61M37 38H45M75 38H83" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="10" y="8" width="100" height="60" rx="14" fill="#080D1A" stroke="#8B5CF6" strokeOpacity="0.35" />
          <circle cx="34" cy="46" r="7" fill="#64F4C3" />
          <circle cx="60" cy="28" r="7" fill="#FBBF24" />
          <circle cx="86" cy="42" r="7" fill="#22D3EE" />
          <path d="M40 42L54 31M66 31L80 39" stroke="#A8B3CF" strokeWidth="2" strokeDasharray="3 3" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="10" y="8" width="100" height="60" rx="14" fill="#080D1A" stroke="#64F4C3" strokeOpacity="0.35" />
          <path d="M26 52L46 26L62 44L76 28L94 52Z" fill="#17223B" stroke="#22D3EE" strokeWidth="1.8" />
          <circle cx="84" cy="21" r="6" fill="#FBBF24" opacity="0.85" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="10" y="8" width="100" height="60" rx="14" fill="#080D1A" stroke="#FBBF24" strokeOpacity="0.35" />
          <path d="M35 30L25 38L35 46M50 30L60 38L50 46" stroke="#64F4C3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M72 24H92V38C92 46 82 52 82 52C82 52 72 46 72 38V24Z" fill="#17223B" stroke="#FBBF24" strokeWidth="2" />
        </svg>
      );
    case 5:
    default:
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
          <rect x="10" y="8" width="100" height="60" rx="14" fill="#080D1A" stroke="#64F4C3" strokeOpacity="0.4" />
          <rect x="26" y="20" width="68" height="36" rx="8" fill="#17223B" stroke="#22D3EE" strokeOpacity="0.4" />
          <circle cx="44" cy="38" r="8" fill="#64F4C3" fillOpacity="0.2" stroke="#64F4C3" strokeWidth="2" />
          <path d="M40.5 38L43 40.5L47.5 35.5" stroke="#64F4C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="58" y="31" width="26" height="4" rx="2" fill="#F8FAFC" />
          <rect x="58" y="40" width="18" height="4" rx="2" fill="#FBBF24" />
        </svg>
      );
  }
}
