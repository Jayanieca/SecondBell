interface IllustrationProps {
  className?: string;
  reducedMotion?: boolean;
}

export function DiscoverCrystalIllustration({ className = '', reducedMotion = false }: IllustrationProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="p-disc-aura" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p-crystal-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="55%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id="p-crystal-right" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      <circle cx="120" cy="96" r="88" fill="url(#p-disc-aura)" />

      {/* Pedestal Rune Base */}
      <ellipse cx="120" cy="164" rx="54" ry="12" fill="#0B1328" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1.2" />
      <ellipse cx="120" cy="164" rx="34" ry="6.5" fill="none" stroke="#64F4C3" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="4 4" />

      {/* Orbital Technical Symbol Rings */}
      <ellipse cx="120" cy="98" rx="68" ry="22" transform="rotate(-14 120 98)" stroke="#22D3EE" strokeOpacity="0.28" strokeWidth="1.1" strokeDasharray="3 5" />
      <ellipse cx="120" cy="98" rx="64" ry="20" transform="rotate(18 120 98)" stroke="#64F4C3" strokeOpacity="0.28" strokeWidth="1.1" />

      {/* Technical Symbols */}
      <g fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" opacity="0.9">
        <text x="44" y="84" fill="#64F4C3">{'{ }'}</text>
        <text x="178" y="76" fill="#22D3EE">{'</>'}</text>
        <text x="54" y="132" fill="#A5F3FC">01</text>
        <text x="176" y="128" fill="#FBBF24">λ</text>
      </g>

      {/* Levitating Multifaceted Crystal */}
      <g className={reducedMotion ? undefined : 'sb-float-slow'}>
        <polygon points="120,28 88,82 120,104" fill="url(#p-crystal-left)" />
        <polygon points="120,28 152,82 120,104" fill="url(#p-crystal-right)" />
        <polygon points="88,82 120,144 120,104" fill="#0D9488" />
        <polygon points="152,82 120,144 120,104" fill="#1E40AF" />
        {/* Inner Bright Facet Edge */}
        <path d="M120 28 V144 M88 82 L120 104 L152 82" stroke="#ECFEFF" strokeOpacity="0.72" strokeWidth="1.2" />
        <polygon points="120,28 152,82 120,144 88,82" fill="none" stroke="#64F4C3" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

export function ExploreWorldIllustration({ className = '', reducedMotion = false }: IllustrationProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="p-world-aura" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.32" />
          <stop offset="60%" stopColor="#8B5CF6" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p-world-cliff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D2B54" />
          <stop offset="100%" stopColor="#091024" />
        </linearGradient>
        <linearGradient id="p-world-path" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#64F4C3" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>

      <circle cx="120" cy="96" r="88" fill="url(#p-world-aura)" />

      {/* Orbiting Moonlet & Ring */}
      <ellipse cx="120" cy="92" rx="82" ry="30" transform="rotate(-8 120 92)" stroke="#22D3EE" strokeOpacity="0.26" strokeWidth="1.1" strokeDasharray="4 6" />
      <circle cx="192" cy="70" r="8" fill="#FEF3C7" opacity="0.9" />

      {/* Miniature Floating World */}
      <g className={reducedMotion ? undefined : 'sb-float-mid'}>
        {/* Underside Rock Mass */}
        <path d="M56 108 Q120 92 184 108 L160 144 L138 136 L120 166 L98 138 L78 148 Z" fill="url(#p-world-cliff)" />
        {/* Lush Canopy Crest */}
        <path d="M50 108 Q120 88 190 108 L174 118 Q120 102 66 118 Z" fill="#17695E" />
        <path d="M50 108 Q120 88 190 108" stroke="#64F4C3" strokeWidth="1.6" />

        {/* Miniature Forest & Beacon Tower */}
        <path d="M78 103 L87 72 L96 103 Z" fill="#0F4649" />
        <path d="M92 103 L103 64 L114 103 Z" fill="#175F5B" />
        <rect x="142" y="64" width="16" height="40" rx="2" fill="#18274F" stroke="#22D3EE" strokeOpacity="0.6" strokeWidth="1.2" />
        <path d="M139 64 L150 44 L161 64 Z" fill="#293F78" />
        <circle cx="150" cy="41" r="3" fill="#FBBF24" />

        {/* Illuminated Winding Path & Waterfall */}
        <path
          d="M72 106 C96 98, 122 106, 146 98"
          stroke="url(#p-world-path)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M116 112 V154" stroke="#22D3EE" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
        <path
          d="M116 112 V154"
          stroke="#ECFEFF"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          className={reducedMotion ? undefined : 'sb-waterfall-flow'}
        />
      </g>
    </svg>
  );
}

export function CreateBlueprintIllustration({ className = '', reducedMotion = false }: IllustrationProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="p-create-aura" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p-holo-beam" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="120" cy="96" r="88" fill="url(#p-create-aura)" />

      {/* Emitter Platform */}
      <ellipse cx="120" cy="162" rx="58" ry="12" fill="#0B1328" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.2" />
      <polygon points="74,158 166,158 192,62 48,62" fill="url(#p-holo-beam)" />

      {/* Holographic Isometric Blueprint Planes */}
      <g className={reducedMotion ? undefined : 'sb-float-slow'}>
        {/* Rear Wireframe Sheet */}
        <polygon
          points="72,64 166,52 178,118 84,130"
          fill="#0E1B38"
          fillOpacity="0.78"
          stroke="#8B5CF6"
          strokeOpacity="0.7"
          strokeWidth="1.4"
        />
        {/* Front Glowing Blueprint Architecture */}
        <polygon
          points="56,78 152,66 164,134 68,146"
          fill="#0A142D"
          fillOpacity="0.86"
          stroke="#22D3EE"
          strokeWidth="1.5"
        />
        {/* Blueprint Nodes & Connections */}
        <rect x="76" y="88" width="26" height="16" rx="3" stroke="#64F4C3" strokeWidth="1.3" />
        <rect x="118" y="82" width="26" height="16" rx="3" stroke="#22D3EE" strokeWidth="1.3" />
        <rect x="98" y="114" width="38" height="16" rx="3" stroke="#FBBF24" strokeWidth="1.3" />
        <path d="M102 96 H118 M89 104 L108 114 M131 98 L124 114" stroke="#64F4C3" strokeWidth="1.2" />
        <circle cx="102" cy="96" r="2.2" fill="#64F4C3" />
        <circle cx="131" cy="98" r="2.2" fill="#22D3EE" />
      </g>
    </svg>
  );
}

export function AchievePassportIllustration({ className = '', reducedMotion = false }: IllustrationProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="p-ach-aura" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.28" />
          <stop offset="52%" stopColor="#64F4C3" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="p-card-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#162244" />
          <stop offset="100%" stopColor="#0A1126" />
        </linearGradient>
      </defs>

      <circle cx="120" cy="96" r="88" fill="url(#p-ach-aura)" />

      {/* Celestial Crest Ring */}
      <circle cx="120" cy="96" r="66" stroke="#FBBF24" strokeOpacity="0.25" strokeWidth="1.2" strokeDasharray="5 5" />

      {/* Floating Illuminated Digital Passport */}
      <g className={reducedMotion ? undefined : 'sb-float-mid'}>
        <rect
          x="66"
          y="42"
          width="108"
          height="120"
          rx="14"
          fill="url(#p-card-face)"
          stroke="#64F4C3"
          strokeOpacity="0.82"
          strokeWidth="1.6"
        />
        {/* Header Bar */}
        <rect x="80" y="56" width="46" height="5" rx="2.5" fill="#64F4C3" />
        <rect x="80" y="66" width="28" height="3.5" rx="1.75" fill="#94A3B8" opacity="0.65" />

        {/* Verification Shield Crest */}
        <path
          d="M120 82 L140 90 V106 C140 118 131 128 120 132 C109 128 100 118 100 106 V90 Z"
          fill="#0B132B"
          stroke="#FBBF24"
          strokeWidth="1.8"
        />
        <path d="M112 106 L118 112 L129 99" stroke="#64F4C3" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Skill Meter Lines */}
        <rect x="82" y="142" width="76" height="3.5" rx="1.75" fill="#1E2D52" />
        <rect x="82" y="142" width="56" height="3.5" rx="1.75" fill="#22D3EE" />
        <rect x="82" y="150" width="64" height="3.5" rx="1.75" fill="#1E2D52" />
        <rect x="82" y="150" width="42" height="3.5" rx="1.75" fill="#64F4C3" />
      </g>
    </svg>
  );
}

export function EditorialAstrolabeIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 220" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ed-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.24" />
          <stop offset="60%" stopColor="#8B5CF6" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="140" cy="110" r="96" fill="url(#ed-aura)" />

      {/* Outer Astrolabe Calibration Ring */}
      <circle cx="140" cy="110" r="76" stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1.4" />
      <circle cx="140" cy="110" r="60" stroke="#64F4C3" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="4 6" />
      <ellipse cx="140" cy="110" rx="86" ry="28" transform="rotate(-22 140 110)" stroke="#8B5CF6" strokeOpacity="0.4" strokeWidth="1.2" />

      {/* Guided Constellation Pathway: Uncertain Dots -> Clear Illuminated Trajectory */}
      <path
        d="M66 138 C98 134, 110 92, 140 94 C170 96, 184 68, 214 70"
        stroke="#64F4C3"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="66" cy="138" r="4" fill="#94A3B8" />
      <circle cx="102" cy="118" r="4.5" fill="#22D3EE" />
      <circle cx="140" cy="94" r="5.5" fill="#64F4C3" />
      <circle cx="176" cy="78" r="4.5" fill="#22D3EE" />
      <circle cx="214" cy="70" r="6" fill="#FBBF24" />

      {/* Compass Star Center */}
      <path d="M140 62 L145 105 L188 110 L145 115 L140 158 L135 115 L92 110 L135 105 Z" fill="#132042" stroke="#64F4C3" strokeOpacity="0.7" strokeWidth="1.2" />
      <circle cx="140" cy="110" r="4" fill="#F8FAFC" />
    </svg>
  );
}
