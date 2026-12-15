interface RoleIllustrationProps {
  role: string;
  className?: string;
}

export function RoleIllustration({
  role,
  className = 'h-24 w-full',
}: RoleIllustrationProps) {
  const key = role.toLowerCase();

  return (
    <svg
      viewBox="0 0 240 120"
      className={className}
      role="img"
      aria-label={`${role} illustration`}
    >
      <defs>
        <linearGradient id={`role-bg-${key.replace(/[^a-z]/g, '')}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10182B" />
          <stop offset="100%" stopColor="#060A14" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="236"
        height="116"
        rx="14"
        fill={`url(#role-bg-${key.replace(/[^a-z]/g, '')})`}
        stroke="#263354"
        strokeWidth="1.5"
      />

      {key.includes('web') ? (
        /* WEB DEVELOPER: Browser Window + Component Blocks + API Connection */
        <g>
          <rect x="24" y="20" width="136" height="82" rx="8" fill="#0D1526" stroke="#22D3EE" strokeWidth="1.8" />
          <line x1="24" y1="36" x2="160" y2="36" stroke="#263354" strokeWidth="1.5" />
          <circle cx="36" cy="28" r="2.5" fill="#64F4C3" />
          <circle cx="46" cy="28" r="2.5" fill="#22D3EE" />
          <rect x="34" y="46" width="54" height="44" rx="5" fill="#17223B" stroke="#64F4C3" strokeWidth="1.3" />
          <rect x="96" y="46" width="54" height="20" rx="4" fill="#17223B" stroke="#8B5CF6" strokeWidth="1.3" />
          <rect x="96" y="72" width="54" height="18" rx="4" fill="#17223B" stroke="#22D3EE" strokeWidth="1.3" />

          {/* API Database Cylinder */}
          <path d="M160 60 H182" stroke="#64F4C3" strokeWidth="2" strokeDasharray="4 3" />
          <ellipse cx="200" cy="44" rx="20" ry="7" fill="#17223B" stroke="#64F4C3" strokeWidth="1.6" />
          <path d="M180 44 V78 C180 82 189 85 200 85 C211 85 220 82 220 78 V44" fill="#10182B" stroke="#64F4C3" strokeWidth="1.6" />
          <text x="200" y="68" textAnchor="middle" fill="#64F4C3" fontSize="9" fontFamily="monospace" fontWeight="bold">
            SQL
          </text>
        </g>
      ) : key.includes('ai') || key.includes('ml') ? (
        /* AI / ML ENGINEER: Neural Network + Evaluation Curve */
        <g>
          {/* Edges */}
          {[32, 60, 88].map((y1) =>
            [42, 78].map((y2) => (
              <line key={`${y1}-${y2}`} x1="46" y1={y1} x2="104" y2={y2} stroke="#8B5CF6" strokeWidth="1.5" opacity="0.65" />
            ))
          )}
          {[42, 78].map((y2) => (
            <line key={y2} x1="104" y1={y2} x2="152" y2="60" stroke="#22D3EE" strokeWidth="1.8" opacity="0.8" />
          ))}
          {[32, 60, 88].map((y) => (
            <circle key={y} cx="46" cy={y} r="7" fill="#17223B" stroke="#64F4C3" strokeWidth="2" />
          ))}
          {[42, 78].map((y) => (
            <circle key={y} cx="104" cy={y} r="8" fill="#17223B" stroke="#A78BFA" strokeWidth="2" />
          ))}
          <circle cx="152" cy="60" r="9" fill="#17223B" stroke="#22D3EE" strokeWidth="2.2" />

          {/* Loss Curve Box */}
          <rect x="172" y="26" width="48" height="68" rx="7" fill="#0B1120" stroke="#263354" strokeWidth="1.4" />
          <path d="M180 40 Q190 74 212 80" fill="none" stroke="#64F4C3" strokeWidth="2.2" />
          <line x1="178" y1="84" x2="214" y2="84" stroke="#A8B3CF" strokeWidth="1" />
        </g>
      ) : key.includes('embedded') ? (
        /* EMBEDDED SYSTEMS DEVELOPER: Microcontroller + Sensor Waveform */
        <g>
          {/* Chip Pins */}
          {[38, 52, 66, 80].map((y) => (
            <g key={y}>
              <line x1="28" y1={y} x2="44" y2={y} stroke="#FBBF24" strokeWidth="2.5" />
              <line x1="98" y1={y} x2="114" y2={y} stroke="#FBBF24" strokeWidth="2.5" />
            </g>
          ))}
          <rect x="44" y="28" width="54" height="64" rx="8" fill="#17223B" stroke="#FBBF24" strokeWidth="2" />
          <text x="71" y="56" textAnchor="middle" fill="#64F4C3" fontSize="10" fontFamily="monospace" fontWeight="bold">
            MCU
          </text>
          <text x="71" y="70" textAnchor="middle" fill="#FBBF24" fontSize="8" fontFamily="monospace">
            0x2A
          </text>

          {/* Oscilloscope Waveform */}
          <rect x="126" y="26" width="90" height="68" rx="8" fill="#060A14" stroke="#22D3EE" strokeWidth="1.6" />
          <path
            d="M134 62 Q146 34 158 62 T182 62 T208 62"
            fill="none"
            stroke="#64F4C3"
            strokeWidth="2.4"
          />
        </g>
      ) : key.includes('cloud') ? (
        /* CLOUD ENGINEER: Container Cluster + CI/CD Gate */
        <g>
          <path
            d="M66 44 C50 44 40 54 40 66 C40 78 50 86 64 86 H172 C188 86 198 76 198 64 C198 52 186 44 174 44 C168 30 154 22 138 22 C122 22 110 30 104 42 C96 38 80 38 66 44 Z"
            fill="#10182B"
            stroke="#22D3EE"
            strokeWidth="2"
          />
          <rect x="64" y="52" width="30" height="24" rx="5" fill="#17223B" stroke="#64F4C3" strokeWidth="1.6" />
          <rect x="104" y="52" width="30" height="24" rx="5" fill="#17223B" stroke="#22D3EE" strokeWidth="1.6" />
          <rect x="144" y="52" width="30" height="24" rx="5" fill="#17223B" stroke="#8B5CF6" strokeWidth="1.6" />
          <path d="M94 64 H104 M134 64 H144" stroke="#FBBF24" strokeWidth="2" />
        </g>
      ) : key.includes('security') ? (
        /* DEFENSIVE SECURITY ANALYST: Shield + Access Matrix + Audit Lock */
        <g>
          <path
            d="M72 22 L112 34 V62 C112 82 94 96 72 102 C50 96 32 82 32 62 V34 Z"
            fill="#17223B"
            stroke="#64F4C3"
            strokeWidth="2.2"
          />
          <path d="M60 60 L69 69 L86 50" fill="none" stroke="#64F4C3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {/* Access Audit Rows */}
          <rect x="128" y="28" width="88" height="64" rx="8" fill="#0D1526" stroke="#263354" strokeWidth="1.5" />
          <line x1="140" y1="44" x2="186" y2="44" stroke="#64F4C3" strokeWidth="3" strokeLinecap="round" />
          <circle cx="200" cy="44" r="4" fill="#64F4C3" />
          <line x1="140" y1="60" x2="186" y2="60" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <circle cx="200" cy="60" r="4" fill="#FBBF24" />
          <line x1="140" y1="76" x2="186" y2="76" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          <circle cx="200" cy="76" r="4" fill="#22D3EE" />
        </g>
      ) : (
        /* SOFTWARE DEVELOPER: Data Structures & Modular Blocks */
        <g>
          {/* Array Bars */}
          {[
            { x: 30, h: 32, c: '#22D3EE' },
            { x: 48, h: 48, c: '#64F4C3' },
            { x: 66, h: 24, c: '#8B5CF6' },
            { x: 84, h: 56, c: '#64F4C3' },
          ].map((bar) => (
            <rect
              key={bar.x}
              x={bar.x}
              y={94 - bar.h}
              width="12"
              height={bar.h}
              rx="3"
              fill={bar.c}
              fillOpacity="0.85"
            />
          ))}

          {/* Modular Stack / Queue Nodes */}
          <rect x="124" y="28" width="84" height="18" rx="5" fill="#17223B" stroke="#22D3EE" strokeWidth="1.6" />
          <rect x="124" y="52" width="84" height="18" rx="5" fill="#17223B" stroke="#64F4C3" strokeWidth="1.6" />
          <rect x="124" y="76" width="84" height="18" rx="5" fill="#17223B" stroke="#8B5CF6" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
}
