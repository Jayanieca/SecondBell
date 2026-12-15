import type { UserProfile } from '../../types/curriculum';

const SKIN_HEX = ['#FFE2C6', '#FFD5AE', '#DC9568', '#B8724B', '#8E5038', '#5E342A'];
const HAIR_HEX = ['#1F1930', '#7D3B2F', '#E7BC69', '#C8C5EE', '#D8729D', '#5FDAB2'];
const COAT_HEX = ['#64F4C3', '#8B5CF6', '#FF8E6B', '#38BDF8', '#334155', '#FBBF24'];
const EYE_HEX = ['#231A2E', '#22D3EE', '#34D399', '#FBBF24', '#A78BFA'];

const HAIR_PATHS = [
  // 0: Swept
  'M24 38Q15 5 50 7Q84 4 76 38L62 23 52 31 48 23 34 33 32 41Z',
  // 1: Curls
  'M23 41Q8 9 37 14Q54 -3 68 12Q86 16 76 43L65 28 41 24 33 36Z',
  // 2: Long
  'M23 53L19 29Q19 5 50 6Q79 4 80 32L78 58 69 45 65 23 35 29 31 46Z',
  // 3: Spiky
  'M24 37L20 20L32 23L38 6L49 18L59 4L67 21L80 17L76 37L64 25L50 28L35 25Z',
  // 4: Bob
  'M22 47Q19 6 50 7Q81 6 78 47L71 49L67 25L33 25L29 49Z',
  // 5: Braids
  'M24 39Q20 7 50 7Q80 7 76 39L64 24L36 24Z M21 38H28V57H21Z M72 38H79V57H72Z',
];

export type CharacterAppearance = Pick<
  UserProfile,
  'type' | 'skin' | 'hair' | 'style' | 'coat' | 'gear'
> &
  Partial<
    Pick<
      UserProfile,
      | 'bodyStyle'
      | 'faceShape'
      | 'eyeStyle'
      | 'eyeColour'
      | 'outfitStyle'
      | 'shoeStyle'
      | 'glasses'
      | 'headphones'
      | 'backpack'
      | 'accessory'
    >
  >;

export function PersonGraphic({
  profile,
  animated = true,
}: {
  profile: CharacterAppearance;
  animated?: boolean;
}) {
  const dark = '#0D1326';
  const skin = SKIN_HEX[profile.skin] ?? SKIN_HEX[2];
  const hair = HAIR_HEX[profile.hair] ?? HAIR_HEX[0];
  const coat = COAT_HEX[profile.coat] ?? COAT_HEX[0];
  const eyeColor = EYE_HEX[profile.eyeColour ?? 0] ?? EYE_HEX[0];
  const hairPath = HAIR_PATHS[profile.style] ?? HAIR_PATHS[0];

  const bodyStyle = profile.bodyStyle ?? 0;
  const faceShape = profile.faceShape ?? 0;
  const eyeStyle = profile.eyeStyle ?? 0;
  const outfitStyle = profile.outfitStyle ?? profile.type ?? 0;
  const shoeStyle = profile.shoeStyle ?? 0;
  const glasses = profile.glasses ?? (profile.gear === 1 ? 1 : 0);
  const headphones = profile.headphones ?? (profile.gear === 2 ? 1 : 0);
  const backpack = profile.backpack ?? 1;
  const accessory = profile.accessory ?? 0;

  const torsoScaleX = bodyStyle === 1 ? 1.07 : bodyStyle === 2 ? 0.94 : 1;
  const torsoScaleY = bodyStyle === 2 ? 0.96 : 1;

  const faceRx = faceShape === 1 ? 19 : faceShape === 2 ? 9 : 15;
  const faceWidth = faceShape === 1 ? 44 : 47;
  const faceX = faceShape === 1 ? 28.5 : 27;

  return (
    <g
      stroke={dark}
      strokeWidth="2.5"
      strokeLinejoin="round"
      className={animated ? 'sb-char-breathe' : undefined}
    >
      {/* Ground Contact Shadow */}
      <ellipse cx="50" cy="114" rx="26" ry="4" fill="#050912" opacity="0.45" stroke="none" />

      {/* Back Layer: Backpack / Digital Cape */}
      {backpack === 1 && (
        <g>
          <rect x="20" y="54" width="13" height="28" rx="5" fill="#7C4A33" />
          <rect x="67" y="54" width="13" height="28" rx="5" fill="#7C4A33" />
          <path d="M22 64H31M69 64H78" stroke="#FBBF24" strokeWidth="2" />
        </g>
      )}
      {backpack === 2 && (
        <g>
          <rect x="21" y="52" width="12" height="30" rx="4" fill="#1E293B" />
          <rect x="67" y="52" width="12" height="30" rx="4" fill="#1E293B" />
          <rect x="24" y="58" width="4" height="12" rx="1" fill="#22D3EE" stroke="none" />
          <rect x="72" y="58" width="4" height="12" rx="1" fill="#22D3EE" stroke="none" />
        </g>
      )}
      {backpack === 3 && (
        <g>
          <path d="M24 56Q12 78 6 102L50 93L94 102Q88 78 76 56Z" fill={coat} opacity="0.88" />
          <path d="M14 96L50 88L86 96" stroke="#22D3EE" strokeWidth="2" fill="none" />
        </g>
      )}

      {/* Torso + Legs + Shoes */}
      <g transform={`translate(50 84) scale(${torsoScaleX} ${torsoScaleY}) translate(-50 -84)`}>
        <path d="M35 80L30 105H46L50 88L55 105H71L65 78Z" fill="#232E4F" />
        <path d="M47 88L50 86L53 88" stroke="#151D36" strokeWidth="2" fill="none" />

        {/* Shoes */}
        {shoeStyle === 0 && (
          <>
            <path d="M27 104H46V113H24Z" fill="#4A3228" />
            <path d="M54 104H74L78 113H54Z" fill="#4A3228" />
          </>
        )}
        {shoeStyle === 1 && (
          <>
            <path d="M26 104H46V113H23Z" fill="#1E293B" />
            <path d="M54 104H75L79 113H54Z" fill="#1E293B" />
            <path d="M24 111H45M55 111H77" stroke="#64F4C3" strokeWidth="2.2" />
          </>
        )}
        {shoeStyle === 2 && (
          <>
            <path d="M26 101H47V114H22Z" fill="#334155" />
            <path d="M53 101H75L79 114H53Z" fill="#334155" />
            <path d="M29 107H43M57 107H71" stroke="#22D3EE" strokeWidth="2" />
          </>
        )}

        {/* Outfit Body + Rim Highlight */}
        <path
          d="M36 51L21 77L30 83L36 74L34 87H66L64 73L71 83L80 76L65 51Z"
          fill={coat}
        />
        <path
          d="M36 53L24 76M64 53L76 75"
          stroke="#FFFFFF"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          fill="none"
        />

        {/* Outfit Style Details */}
        {outfitStyle === 0 && (
          <>
            <path d="M35 81H65V86H35Z" fill="#523A2E" />
            <rect x="46" y="79" width="8" height="8" rx="1.5" fill="#FBBF24" />
            <path d="M30 52Q50 61 70 52L67 63L49 68L32 61Z" fill="#FDE68A" />
          </>
        )}
        {outfitStyle === 1 && (
          <>
            <path d="M36 53Q50 61 64 53L61 63H39Z" fill="#10182B" />
            <path d="M44 63V71M56 63V71" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M41 72L36 76L41 80M59 72L64 76L59 80" stroke="#F8FAFC" strokeWidth="2.2" fill="none" />
          </>
        )}
        {outfitStyle === 2 && (
          <>
            <path d="M27 59L18 72L32 74L39 63H61L68 74L82 72L73 59Z" fill="#94A3B8" />
            <path d="M39 66H61L57 82H43Z" fill="#1E293B" />
            <circle cx="50" cy="73" r="4.5" fill="#22D3EE" stroke="none" />
          </>
        )}
        {outfitStyle === 3 && (
          <>
            <path d="M50 55V86" stroke="#10182B" strokeWidth="2.5" />
            <rect x="37" y="65" width="9" height="8" rx="1.5" fill="#10182B" />
            <rect x="54" y="65" width="9" height="8" rx="1.5" fill="#10182B" />
          </>
        )}

        {/* Accessory Layer */}
        {accessory === 1 && (
          <g>
            <path d="M33 67L66 80" strokeWidth="4" stroke="#764633" />
            <circle cx="50" cy="73" r="6" fill="#FBBF24" />
            <circle cx="50" cy="73" r="2.2" fill="#64F4C3" stroke="none" />
          </g>
        )}
        {accessory === 2 && (
          <g>
            <rect x="70" y="72" width="9" height="6" rx="2" fill="#22D3EE" />
            <path d="M78 66L86 62M78 70L88 70" stroke="#64F4C3" strokeWidth="1.8" />
          </g>
        )}
        {accessory === 3 && (
          <g>
            <circle cx="82" cy="48" r="6.5" fill="#17223B" stroke="#22D3EE" strokeWidth="2" />
            <circle cx="82" cy="48" r="2.3" fill="#64F4C3" stroke="none" />
          </g>
        )}
      </g>

      {/* Neck Shadow */}
      <rect x="44" y="53" width="12" height="5" rx="2" fill="#0B1020" opacity="0.28" stroke="none" />

      {/* Head & Face */}
      <rect x={faceX} y="15" width={faceWidth} height="43" rx={faceRx} fill={skin} />
      {/* Subtle Cheek Warmth */}
      <ellipse cx="35" cy="44" rx="3.2" ry="1.6" fill="#FB7185" opacity="0.22" stroke="none" />
      <ellipse cx="65" cy="44" rx="3.2" ry="1.6" fill="#FB7185" opacity="0.22" stroke="none" />

      {/* Eyes (with blinking animation) */}
      <g className={animated ? 'sb-char-blink' : undefined}>
        {eyeStyle === 0 && (
          <>
            <circle cx="41" cy="39" r="3.2" fill={eyeColor} stroke="none" />
            <circle cx="59" cy="39" r="3.2" fill={eyeColor} stroke="none" />
            <circle cx="42" cy="38" r="1.1" fill="#FFFFFF" stroke="none" />
            <circle cx="60" cy="38" r="1.1" fill="#FFFFFF" stroke="none" />
          </>
        )}
        {eyeStyle === 1 && (
          <>
            <rect x="37.5" y="37" width="7" height="4.2" rx="2" fill={eyeColor} stroke="none" />
            <rect x="55.5" y="37" width="7" height="4.2" rx="2" fill={eyeColor} stroke="none" />
          </>
        )}
        {eyeStyle === 2 && (
          <>
            <circle cx="41" cy="39" r="3.8" fill={eyeColor} stroke="none" />
            <circle cx="59" cy="39" r="3.8" fill={eyeColor} stroke="none" />
            <circle cx="42.2" cy="37.7" r="1.3" fill="#FFFFFF" stroke="none" />
            <circle cx="60.2" cy="37.7" r="1.3" fill="#FFFFFF" stroke="none" />
          </>
        )}
      </g>

      {/* Smile */}
      <path d="M46 46q4 3 8 0" fill="none" strokeLinecap="round" strokeWidth="2.2" />

      {/* Hair + Subtle Highlight */}
      <path d={hairPath} fill={hair} />
      <path d="M35 16Q50 11 65 16" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.8" strokeLinecap="round" />

      {/* Glasses */}
      {glasses === 1 && (
        <g fill="none" stroke="#F8FAFC" strokeWidth="2.1">
          <circle cx="41" cy="39" r="7.5" />
          <circle cx="59" cy="39" r="7.5" />
          <path d="M48.5 39H51.5" />
        </g>
      )}
      {glasses === 2 && (
        <g>
          <rect
            x="32"
            y="34"
            width="36"
            height="10"
            rx="4"
            fill="#22D3EE"
            fillOpacity="0.28"
            stroke="#22D3EE"
            strokeWidth="2"
          />
          <path d="M36 39H44" stroke="#F8FAFC" strokeWidth="1.5" />
        </g>
      )}

      {/* Headphones */}
      {headphones === 1 && (
        <g>
          <path d="M24 32Q25 3 50 4Q75 3 76 32" stroke="#FBBF24" strokeWidth="5" fill="none" />
          <rect x="19" y="31" width="10" height="16" rx="4" fill={coat} />
          <rect x="71" y="31" width="10" height="16" rx="4" fill={coat} />
        </g>
      )}
      {headphones === 2 && (
        <g>
          <path d="M24 33Q26 5 50 6Q74 5 76 33" stroke="#22D3EE" strokeWidth="3.8" fill="none" />
          <rect x="19" y="32" width="9" height="14" rx="3" fill="#17223B" stroke="#22D3EE" strokeWidth="2" />
          <rect x="72" y="32" width="9" height="14" rx="3" fill="#17223B" stroke="#22D3EE" strokeWidth="2" />
          <path d="M72 44L60 49" stroke="#22D3EE" strokeWidth="2" />
        </g>
      )}
    </g>
  );
}

export function CharacterPortrait({
  profile,
  className = '',
  label = 'Character',
  animated = true,
}: {
  profile: CharacterAppearance;
  className?: string;
  label?: string;
  animated?: boolean;
}) {
  return (
    <svg className={className} viewBox="0 0 100 120" aria-label={label}>
      <PersonGraphic profile={profile} animated={animated} />
    </svg>
  );
}
