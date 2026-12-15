import { memo, useId } from 'react';
import type { UserProfile } from '../../types/curriculum';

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
      | 'eyebrowStyle'
      | 'expression'
      | 'facialHair'
      | 'outfitStyle'
      | 'secondaryColor'
      | 'shoeColor'
      | 'glowColor'
      | 'shoeStyle'
      | 'glasses'
      | 'headphones'
      | 'hat'
      | 'backpack'
      | 'watch'
      | 'cape'
      | 'companion'
      | 'holoDisplay'
      | 'achievementPin'
      | 'accessory'
    >
  >;

export type CharacterPose = 'front' | 'threeQuarter';

export type CharacterVariant = 'full' | 'half' | 'portrait' | 'mini';

export type CharacterCameraFocus =
  | 'full'
  | 'head'
  | 'face'
  | 'torso'
  | 'feet'
  | 'accessory';

export type CharacterAnimationState =
  | 'idle'
  | 'walking'
  | 'thinking'
  | 'reading'
  | 'coding'
  | 'celebrating'
  | 'levelUp'
  | 'questComplete'
  | 'bossChallenge'
  | 'achievementReceived';

export const SKIN_PALETTES = [
  { base: '#FCE1CA', mid: '#EEC0A0', shadow: '#D39C7B', blush: '#F48A94' }, // 0 Porcelain
  { base: '#F7CEAB', mid: '#E3AC84', shadow: '#C4855D', blush: '#EC7F8A' }, // 1 Light
  { base: '#DDA074', mid: '#C48053', shadow: '#9E5E36', blush: '#DC6D75' }, // 2 Warm Sand
  { base: '#B9784E', mid: '#9B5B35', shadow: '#774020', blush: '#BA565E' }, // 3 Golden Brown
  { base: '#8B5035', mid: '#703C25', shadow: '#512817', blush: '#9B4249' }, // 4 Rich Chestnut
  { base: '#5E3527', mid: '#47251A', shadow: '#30170F', blush: '#753139' }, // 5 Deep Espresso
] as const;

export const HAIR_PALETTES = [
  { base: '#1E1B2E', highlight: '#3F3A5E', shadow: '#0E0C18' }, // 0 Black
  { base: '#7E3529', highlight: '#A84E3C', shadow: '#4E1D16' }, // 1 Auburn
  { base: '#E2B65F', highlight: '#F6D98E', shadow: '#A87D2F' }, // 2 Blonde
  { base: '#C7CBE0', highlight: '#EAEDF8', shadow: '#7C84A6' }, // 3 Silver
  { base: '#8D6144', highlight: '#B58462', shadow: '#5D3D28' }, // 4 Light Brown
  { base: '#2B7CD3', highlight: '#60B2FA', shadow: '#164B8A' }, // 5 Blue
  { base: '#432A21', highlight: '#6B4638', shadow: '#261510' }, // 6 Dark Brown
  { base: '#7C4DFF', highlight: '#AE8EFF', shadow: '#4B24A8' }, // 7 Violet
] as const;

export const OUTFIT_COLOR_PALETTES = [
  { base: '#149E7D', highlight: '#64F4C3', dark: '#0B5947', hex: '#64F4C3' }, // 0 Mint
  { base: '#6D3CE0', highlight: '#A78BFA', dark: '#3D1E8C', hex: '#8B5CF6' }, // 1 Electric Violet
  { base: '#D95D43', highlight: '#FF8E6B', dark: '#8A3321', hex: '#FF8E6B' }, // 2 Solar Coral
  { base: '#0E8BB8', highlight: '#38BDF8', dark: '#0A4E6E', hex: '#38BDF8' }, // 3 Luminous Sky
  { base: '#25314D', highlight: '#475569', dark: '#111829', hex: '#334155' }, // 4 Obsidian Slate
  { base: '#C98A1B', highlight: '#FBBF24', dark: '#784F0B', hex: '#FBBF24' }, // 5 Starlight Gold
] as const;

export const EYE_SWATCH_HEX = [
  '#2C1E26', // 0 Espresso
  '#22D3EE', // 1 Cyan
  '#34D399', // 2 Emerald
  '#F59E0B', // 3 Amber
  '#A78BFA', // 4 Violet
] as const;

export const VARIANT_VIEWBOX: Record<CharacterVariant, string> = {
  full: '0 0 220 340',
  half: '14 14 192 204',
  portrait: '48 16 124 124',
  mini: '28 16 164 316',
};

const ANIMATION_WRAPPER_CLASS: Record<CharacterAnimationState, string> = {
  idle: 'sb-char-breathe',
  walking: 'sb-char-walk',
  thinking: 'sb-char-think',
  reading: 'sb-char-think',
  coding: 'sb-char-breathe',
  celebrating: 'sb-char-celebrate',
  levelUp: 'sb-char-celebrate',
  questComplete: 'sb-char-celebrate',
  bossChallenge: 'sb-char-boss',
  achievementReceived: 'sb-char-celebrate',
};

function getJawPath(faceShape: number): string {
  // Centered around x=110, head top y=34, chin y=98
  if (faceShape === 1) {
    // Oval
    return 'M84 61 C84 40, 136 40, 136 61 L135 76 C134 90, 122 98, 110 99 C98 98, 86 90, 85 76 Z';
  }
  if (faceShape === 2) {
    // Angular
    return 'M84 60 C84 40, 136 40, 136 60 L135 76 L124 93 L110 99 L96 93 L85 76 Z';
  }
  // 0 Rounded
  return 'M83 61 C83 40, 137 40, 137 61 C137 83, 127 98, 110 98 C93 98, 83 83, 83 61 Z';
}

export const CharacterSceneGraph = memo(function CharacterSceneGraph({
  profile,
  animated = true,
  pose = 'front',
  animationState = 'idle',
  idPrefix,
}: {
  profile: CharacterAppearance;
  animated?: boolean;
  pose?: CharacterPose;
  animationState?: CharacterAnimationState;
  idPrefix: string;
}) {
  const skin = SKIN_PALETTES[profile.skin ?? 2] ?? SKIN_PALETTES[2];
  const hair = HAIR_PALETTES[profile.hair ?? 0] ?? HAIR_PALETTES[0];
  const primary = OUTFIT_COLOR_PALETTES[profile.coat ?? 0] ?? OUTFIT_COLOR_PALETTES[0];
  const secondary =
    OUTFIT_COLOR_PALETTES[profile.secondaryColor ?? 5] ?? OUTFIT_COLOR_PALETTES[5];
  const shoeCol =
    OUTFIT_COLOR_PALETTES[profile.shoeColor ?? 4] ?? OUTFIT_COLOR_PALETTES[4];
  const glowCol =
    OUTFIT_COLOR_PALETTES[profile.glowColor ?? 0] ?? OUTFIT_COLOR_PALETTES[0];
  const eyeHex = EYE_SWATCH_HEX[profile.eyeColour ?? 0] ?? EYE_SWATCH_HEX[0];

  const bodyStyle = profile.bodyStyle ?? 0;
  const faceShape = profile.faceShape ?? 0;
  const eyeStyle = profile.eyeStyle ?? 0;
  const eyebrowStyle = profile.eyebrowStyle ?? 0;
  const expression = profile.expression ?? 0;
  const facialHair = profile.facialHair ?? 0;
  const hairStyle = profile.style ?? 0;
  const outfitStyle = profile.outfitStyle ?? profile.type ?? 0;
  const shoeStyle = profile.shoeStyle ?? 0;
  const glasses = profile.glasses ?? (profile.gear === 1 ? 1 : 0);
  const headphones = profile.headphones ?? (profile.gear === 2 ? 1 : 0);
  const hat = profile.hat ?? 0;
  const backpack = profile.backpack ?? 1;
  const watch = profile.watch ?? 0;
  const cape = profile.cape ?? 0;
  const companion = profile.companion ?? 0;
  const holoDisplay = profile.holoDisplay ?? 0;
  const achievementPin = profile.achievementPin ?? 0;
  const accessory = profile.accessory ?? 0;

  const isThreeQuarter = pose === 'threeQuarter';
  const torsoScaleX = bodyStyle === 1 ? 1.07 : bodyStyle === 2 ? 0.94 : 1;
  const torsoScaleY = bodyStyle === 2 ? 0.96 : 1;

  const animClass = animated ? ANIMATION_WRAPPER_CLASS[animationState] : undefined;
  const isCelebrating =
    animationState === 'celebrating' ||
    animationState === 'levelUp' ||
    animationState === 'questComplete' ||
    animationState === 'achievementReceived';
  const isCodingOrReading = animationState === 'coding' || animationState === 'reading';
  const isBossPose = animationState === 'bossChallenge';

  const gId = (name: string) => `${idPrefix}-${name}`;
  const line = '#090F1E';

  // Right arm rotation for interactive states
  const rightArmTransform = isCelebrating
    ? 'rotate(-36 144 122)'
    : isBossPose
    ? 'rotate(-16 144 122)'
    : isCodingOrReading
    ? 'rotate(-24 144 122)'
    : isThreeQuarter
    ? 'rotate(-8 144 122)'
    : undefined;

  const leftArmTransform = isCelebrating
    ? 'rotate(24 76 122)'
    : isCodingOrReading
    ? 'rotate(18 76 122)'
    : isThreeQuarter
    ? 'rotate(6 76 122)'
    : undefined;

  const headTransform =
    animationState === 'thinking'
      ? 'rotate(-5 110 92)'
      : isThreeQuarter
      ? 'translate(2 0)'
      : undefined;

  return (
    <g>
      <defs>
        <linearGradient id={gId('skin')} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={skin.base} />
          <stop offset="68%" stopColor={skin.mid} />
          <stop offset="100%" stopColor={skin.shadow} />
        </linearGradient>
        <linearGradient id={gId('hair')} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={hair.highlight} />
          <stop offset="48%" stopColor={hair.base} />
          <stop offset="100%" stopColor={hair.shadow} />
        </linearGradient>
        <linearGradient id={gId('coat')} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={primary.highlight} />
          <stop offset="45%" stopColor={primary.base} />
          <stop offset="100%" stopColor={primary.dark} />
        </linearGradient>
        <linearGradient id={gId('sec')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={secondary.highlight} />
          <stop offset="60%" stopColor={secondary.base} />
          <stop offset="100%" stopColor={secondary.dark} />
        </linearGradient>
        <linearGradient id={gId('shoe')} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor={shoeCol.highlight} />
          <stop offset="50%" stopColor={shoeCol.base} />
          <stop offset="100%" stopColor={shoeCol.dark} />
        </linearGradient>
        <linearGradient id={gId('pants')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#263354" />
          <stop offset="60%" stopColor="#18223C" />
          <stop offset="100%" stopColor="#0E1529" />
        </linearGradient>
        <linearGradient id={gId('cape')} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={primary.dark} />
          <stop offset="65%" stopColor={secondary.base} />
          <stop offset="100%" stopColor="#091022" />
        </linearGradient>
        <radialGradient id={gId('glow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor={glowCol.highlight} stopOpacity="0.85" />
          <stop offset="100%" stopColor={glowCol.base} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Contact Ground Shadow */}
      <ellipse cx="110" cy="322" rx="46" ry="8" fill="#03060F" opacity="0.55" />
      <ellipse cx="110" cy="322" rx="34" ry="4.5" fill={glowCol.highlight} opacity="0.2" />

      {/* Level-up / Celebration Aura Ring */}
      {isCelebrating && (
        <ellipse
          cx="110"
          cy="320"
          rx="58"
          ry="11"
          fill="none"
          stroke={glowCol.highlight}
          strokeWidth="2"
          strokeDasharray="6 6"
          opacity="0.75"
        />
      )}

      <g className={animClass}>
        {/* ================= BACK ACCESSORIES: CAPE & BACKPACK ================= */}
        {cape > 0 && (
          <g className={animated ? 'sb-cloak-flutter' : undefined}>
            <path
              d={
                cape === 2
                  ? 'M78 118 C54 166, 40 232, 34 294 L110 278 L186 294 C180 232, 166 166, 142 118 Z'
                  : 'M80 120 C62 172, 52 224, 48 278 L110 264 L172 278 C168 224, 158 172, 140 120 Z'
              }
              fill={`url(#${gId('cape')})`}
              stroke={line}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Cape Rim Trim */}
            <path
              d={cape === 2 ? 'M42 284 L110 270 L178 284' : 'M54 270 L110 258 L166 270'}
              fill="none"
              stroke={cape === 2 ? '#FBBF24' : glowCol.highlight}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        )}

        {backpack > 0 && (
          <g stroke={line} strokeWidth="2.2" strokeLinejoin="round">
            {backpack === 1 && (
              <>
                <rect x="64" y="124" width="22" height="58" rx="8" fill="#6F442E" />
                <rect x="134" y="124" width="22" height="58" rx="8" fill="#6F442E" />
                <path d="M67 142 H83 M137 142 H153" stroke="#FBBF24" strokeWidth="2" />
                <circle cx="75" cy="158" r="2.2" fill="#FBBF24" stroke="none" />
                <circle cx="145" cy="158" r="2.2" fill="#FBBF24" stroke="none" />
              </>
            )}
            {backpack === 2 && (
              <>
                <path d="M66 122 L84 122 L82 184 L62 176 Z" fill="#18223C" />
                <path d="M154 122 L136 122 L138 184 L158 176 Z" fill="#18223C" />
                <line
                  x1="68"
                  y1="136"
                  x2="66"
                  y2="168"
                  stroke={glowCol.highlight}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <line
                  x1="152"
                  y1="136"
                  x2="154"
                  y2="168"
                  stroke={glowCol.highlight}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </>
            )}
            {backpack === 3 && (
              <>
                <rect x="66" y="128" width="18" height="48" rx="6" fill="#2A3656" />
                <rect x="136" y="132" width="18" height="44" rx="6" fill="#2A3656" />
              </>
            )}
          </g>
        )}

        {/* ================= BACK HAIR LAYER ================= */}
        {hairStyle === 2 && (
          <path
            d="M78 62 C70 92, 68 124, 72 146 L88 144 L90 92 L130 92 L132 144 L148 146 C152 124, 150 92, 142 62 Z"
            fill={`url(#${gId('hair')})`}
            stroke={line}
            strokeWidth="2.2"
          />
        )}
        {hairStyle === 4 && (
          <path
            d="M78 60 C72 82, 71 104, 77 116 L143 116 C149 104, 148 82, 142 60 Z"
            fill={`url(#${gId('hair')})`}
            stroke={line}
            strokeWidth="2.2"
          />
        )}
        {hairStyle === 5 && (
          <g fill={`url(#${gId('hair')})`} stroke={line} strokeWidth="2">
            <rect x="74" y="72" width="11" height="58" rx="5.5" />
            <rect x="135" y="72" width="11" height="58" rx="5.5" />
            <path d="M74 88 H85 M74 104 H85 M135 88 H146 M135 104 H146" stroke={glowCol.highlight} strokeWidth="1.5" />
          </g>
        )}
        {hairStyle === 6 && (
          <path
            d="M78 58 C70 86, 70 112, 78 130 L92 122 L128 122 L142 130 C150 112, 150 86, 142 58 Z"
            fill={`url(#${gId('hair')})`}
            stroke={line}
            strokeWidth="2.2"
          />
        )}
        {hairStyle === 7 && (
          <path
            d="M128 46 C148 44, 158 64, 152 104 C149 116, 142 124, 136 124 C134 108, 138 86, 128 66 Z"
            fill={`url(#${gId('hair')})`}
            stroke={line}
            strokeWidth="2.2"
          />
        )}
        {hairStyle === 8 && (
          <circle
            cx="110"
            cy="27"
            r="14"
            fill={`url(#${gId('hair')})`}
            stroke={line}
            strokeWidth="2.2"
          />
        )}

        {/* ================= TORSO, LEGS & FOOTWEAR ================= */}
        <g
          transform={`translate(110 198) scale(${torsoScaleX} ${torsoScaleY}) translate(-110 -198)`}
        >
          {/* LEGS & TROUSERS */}
          <g stroke={line} strokeWidth="2.2" strokeLinejoin="round">
            {/* Left Leg */}
            <path
              d={
                isThreeQuarter
                  ? 'M86 196 L80 250 L82 296 L103 296 L106 248 L110 214 Z'
                  : 'M85 196 L82 252 L83 296 L104 296 L106 250 L110 214 Z'
              }
              fill={`url(#${gId('pants')})`}
            />
            {/* Right Leg */}
            <path
              d={
                isThreeQuarter
                  ? 'M110 214 L116 250 L118 296 L140 296 L138 248 L135 196 Z'
                  : 'M110 214 L114 250 L116 296 L137 296 L138 252 L135 196 Z'
              }
              fill={`url(#${gId('pants')})`}
            />
            {/* Knee Folds & Pocket Seam Shading */}
            <path
              d="M88 250 Q94 253 101 250 M119 250 Q126 253 133 250"
              fill="none"
              stroke="#0A1020"
              strokeWidth="1.8"
            />
            <path
              d="M86 206 L91 224 M134 206 L129 224"
              fill="none"
              stroke="#3B4D7A"
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
          </g>

          {/* FOOTWEAR (5 Distinct Detailed Designs) */}
          <g stroke={line} strokeWidth="2.2" strokeLinejoin="round">
            {shoeStyle === 0 && (
              /* Adventure Boots */
              <>
                <path d="M81 288 H105 L106 314 Q92 318 75 314 Q74 302 81 298 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M115 288 H139 L145 314 Q128 318 114 314 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M75 312 H106 M114 312 H145" stroke="#0B1120" strokeWidth="3.2" />
                <path d="M88 293 H98 M88 299 H98 M122 293 H132 M122 299 H132" stroke="#FBBF24" strokeWidth="1.6" />
              </>
            )}
            {shoeStyle === 1 && (
              /* Futuristic LED Sneakers */
              <>
                <path d="M81 293 H105 L107 314 Q91 317 72 314 Q72 303 81 299 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M115 293 H139 L148 314 Q129 317 113 314 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M73 311 H106 M114 311 H147" stroke={glowCol.highlight} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M75 304 Q84 300 92 304 M128 304 Q136 300 144 304" fill="none" stroke="#F8FAFC" strokeOpacity="0.65" strokeWidth="1.4" />
              </>
            )}
            {shoeStyle === 2 && (
              /* Futuristic Shoes / Cyber Greaves */
              <>
                <path d="M80 282 L106 284 L107 315 Q90 318 73 314 L78 296 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M114 284 L140 282 L147 314 Q130 318 113 315 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M85 289 L99 289 L97 305 L85 305 Z" fill="#17223B" stroke={glowCol.highlight} strokeWidth="1.4" />
                <path d="M121 289 L135 289 L135 305 L123 305 Z" fill="#17223B" stroke={glowCol.highlight} strokeWidth="1.4" />
              </>
            )}
            {shoeStyle === 3 && (
              /* Technical Boots */
              <>
                <path d="M81 285 H105 L106 315 H76 L79 298 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M115 285 H139 L144 315 H114 Z" fill={`url(#${gId('shoe')})`} />
                <rect x="81" y="294" width="24" height="5" rx="1.5" fill={secondary.base} />
                <rect x="115" y="294" width="24" height="5" rx="1.5" fill={secondary.base} />
              </>
            )}
            {shoeStyle === 4 && (
              /* Casual Shoes */
              <>
                <path d="M82 296 H105 L106 314 H74 Q74 304 82 301 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M115 296 H138 L146 314 H114 Z" fill={`url(#${gId('shoe')})`} />
                <path d="M74 312 H106 M114 312 H146" stroke="#E2E8F0" strokeWidth="2.4" />
              </>
            )}
          </g>

          {/* LEFT ARM (Articulated upper arm + sleeve + hand with thumb/fingers) */}
          <g transform={leftArmTransform} stroke={line} strokeWidth="2.2" strokeLinejoin="round">
            {/* Hand & Fingers */}
            <path
              d="M58 186 C55 196, 56 205, 62 207 C67 208, 71 204, 71 196 L72 190 L69 185 Z"
              fill={`url(#${gId('skin')})`}
            />
            <path d="M62 200 V206 M66 200 V206" stroke="#9C6B4B" strokeWidth="1.1" />
            {/* Sleeve */}
            <path
              d="M78 118 C66 126, 58 148, 56 186 L72 188 C75 164, 79 146, 85 134 Z"
              fill={`url(#${gId('coat')})`}
            />
            {/* Cuff */}
            <rect x="55" y="180" width="18" height="6" rx="2.5" fill={`url(#${gId('sec')})`} />
          </g>

          {/* RIGHT ARM (Articulated + optional watch/holo/compass) */}
          <g transform={rightArmTransform} stroke={line} strokeWidth="2.2" strokeLinejoin="round">
            {/* Hand & Fingers */}
            <path
              d="M148 185 L149 196 C149 204, 153 208, 158 207 C164 205, 165 196, 162 186 Z"
              fill={`url(#${gId('skin')})`}
            />
            <path d="M154 200 V206 M158 200 V206" stroke="#9C6B4B" strokeWidth="1.1" />
            {/* Sleeve */}
            <path
              d="M142 118 C154 126, 162 148, 164 186 L148 188 C145 164, 141 146, 135 134 Z"
              fill={`url(#${gId('coat')})`}
            />
            {/* Cuff */}
            <rect x="147" y="180" width="18" height="6" rx="2.5" fill={`url(#${gId('sec')})`} />

            {/* Watch / Digital Wrist Device */}
            {watch > 0 && (
              <g>
                <rect
                  x="148"
                  y="177"
                  width="16"
                  height="8"
                  rx="2.5"
                  fill="#0B1328"
                  stroke={glowCol.highlight}
                  strokeWidth="1.6"
                />
                <circle cx="156" cy="181" r="2.2" fill={glowCol.highlight} stroke="none" />
                {watch === 2 && (
                  <path
                    d="M165 174 L175 169 M165 179 L177 179"
                    stroke={glowCol.highlight}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                )}
              </g>
            )}

            {/* Accessory 2: Holo Wristband */}
            {accessory === 2 && (
              <g className={animated ? 'sb-holo-pulse' : undefined}>
                <rect
                  x="147"
                  y="174"
                  width="17"
                  height="7"
                  rx="2"
                  fill={glowCol.base}
                  stroke={glowCol.highlight}
                  strokeWidth="1.5"
                />
                <path
                  d="M164 174 L178 164 L178 178 Z"
                  fill={glowCol.highlight}
                  fillOpacity="0.28"
                  stroke={glowCol.highlight}
                  strokeWidth="1.2"
                />
              </g>
            )}
          </g>

          {/* TORSO GARMENT BASE + FOLDS + RIM LIGHTING */}
          <g stroke={line} strokeWidth="2.2" strokeLinejoin="round">
            <path
              d="M84 114 L77 132 L81 198 H139 L143 132 L136 114 C126 108, 94 108, 84 114 Z"
              fill={`url(#${gId('coat')})`}
            />
            {/* Soft Rim Lighting & Garment Folds */}
            <path
              d="M83 118 L84 192 M137 118 L136 192"
              stroke="#FFFFFF"
              strokeOpacity="0.24"
              strokeWidth="1.4"
              fill="none"
            />
            <path
              d="M92 162 Q100 168 106 164 M128 164 Q120 170 114 166"
              stroke="#0A1020"
              strokeOpacity="0.38"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* === OUTFIT STYLE DETAILS (6 Distinct Designs) === */}
            {outfitStyle === 0 && (
              /* 0: Adventure Jacket */
              <>
                <path d="M98 112 L110 144 L122 112 Z" fill="#E2E8F0" />
                <path d="M88 114 L103 142 L95 148 L82 126 Z" fill={`url(#${gId('sec')})`} />
                <path d="M132 114 L117 142 L125 148 L138 126 Z" fill={`url(#${gId('sec')})`} />
                <path d="M110 144 V197" stroke="#090F1E" strokeWidth="2" />
                {/* Utility Belt + Brass Buckle */}
                <rect x="80" y="180" width="60" height="10" rx="2.5" fill="#5A3624" />
                <rect x="103" y="178" width="14" height="14" rx="2.5" fill="#FBBF24" />
                <rect x="84" y="182" width="10" height="11" rx="2" fill="#764932" />
                <rect x="126" y="182" width="10" height="11" rx="2" fill="#764932" />
              </>
            )}

            {outfitStyle === 1 && (
              /* 1: Futuristic Hoodie */
              <>
                {/* Draped Hoodie Cowl */}
                <path
                  d="M82 114 Q110 132 138 114 L132 134 Q110 142 88 134 Z"
                  fill={`url(#${gId('sec')})`}
                />
                <path d="M101 134 V154 M119 134 V154" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
                {/* Glowing Tech Seam + Kangaroo Pocket */}
                <path d="M88 164 L100 156 H120 L132 164 L135 190 H85 Z" fill={primary.dark} />
                <path
                  d="M90 152 L110 146 L130 152"
                  fill="none"
                  stroke={glowCol.highlight}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </>
            )}

            {outfitStyle === 2 && (
              /* 2: Fantasy-Tech Armour */
              <>
                {/* Pauldrons */}
                <path d="M68 122 Q76 106 94 114 L88 134 L70 134 Z" fill="#94A3B8" />
                <path d="M152 122 Q144 106 126 114 L132 134 L150 134 Z" fill="#94A3B8" />
                {/* Segmented Chestplate */}
                <path
                  d="M88 120 H132 L126 168 L110 176 L94 168 Z"
                  fill="#182442"
                  stroke={secondary.highlight}
                  strokeWidth="1.8"
                />
                {/* Glowing Circuit Seams & Core */}
                <path
                  d="M92 134 L104 142 M128 134 L116 142 M110 154 V172"
                  stroke={glowCol.highlight}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="110" cy="145" r="7" fill="#0B1328" stroke={glowCol.highlight} strokeWidth="2" />
                <circle cx="110" cy="145" r="3.4" fill={glowCol.highlight} stroke="none" />
                {/* Waist Belt Plate */}
                <path d="M82 182 H138 L134 196 H86 Z" fill="#334155" />
              </>
            )}

            {outfitStyle === 3 && (
              /* 3: Technical Utility */
              <>
                <path d="M98 112 L110 134 L122 112 Z" fill="#0F172A" />
                <path d="M110 134 V197" stroke={glowCol.highlight} strokeWidth="2" />
                <rect x="85" y="136" width="16" height="16" rx="2.5" fill={`url(#${gId('sec')})`} />
                <rect x="119" y="136" width="16" height="16" rx="2.5" fill={`url(#${gId('sec')})`} />
                <path d="M88 114 L92 197 M132 114 L128 197" stroke="#0F172A" strokeWidth="3" />
              </>
            )}

            {outfitStyle === 4 && (
              /* 4: Casual College Outfit */
              <>
                {/* Crisp Inner Tee */}
                <path d="M95 112 L125 112 L120 197 H100 Z" fill="#E2E8F0" />
                <rect x="103" y="136" width="14" height="5" rx="2" fill={secondary.base} stroke="none" />
                {/* Open Overshirt Lapels */}
                <path d="M95 112 L92 126 L98 128 L98 197" fill="none" stroke="#090F1E" strokeWidth="2" />
                <path d="M125 112 L128 126 L122 128 L122 197" fill="none" stroke="#090F1E" strokeWidth="2" />
                <rect x="81" y="186" width="58" height="8" rx="2" fill="#1E293B" />
              </>
            )}

            {outfitStyle === 5 && (
              /* 5: Professional Blazer */
              <>
                {/* Shirt & Structured Blazer Collar */}
                <path d="M98 112 L110 156 L122 112 Z" fill="#F8FAFC" />
                <path d="M94 112 L106 154 L93 150 L87 126 Z" fill={`url(#${gId('sec')})`} />
                <path d="M126 112 L114 154 L127 150 L133 126 Z" fill={`url(#${gId('sec')})`} />
                <circle cx="110" cy="166" r="2.2" fill="#FBBF24" stroke="none" />
                <circle cx="110" cy="180" r="2.2" fill="#FBBF24" stroke="none" />
              </>
            )}

            {/* Accessory 1: Glowing Explorer Compass Strap */}
            {accessory === 1 && (
              <g>
                <path d="M82 138 L138 176" stroke="#6E422C" strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="110" cy="157" r="9.5" fill="#FBBF24" />
                <circle cx="110" cy="157" r="6" fill="#0D192E" />
                <circle cx="110" cy="157" r="3" fill={glowCol.highlight} stroke="none" />
              </g>
            )}

            {/* Achievement Pin */}
            {achievementPin > 0 && (
              <g transform="translate(124, 130)">
                <circle
                  cx="0"
                  cy="0"
                  r="6"
                  fill={achievementPin === 2 ? '#FBBF24' : '#0E172E'}
                  stroke={achievementPin === 2 ? '#FEF3C7' : glowCol.highlight}
                  strokeWidth="1.6"
                />
                <path
                  d="M-2.2 1.5 L0 -2.5 L2.2 1.5 Z"
                  fill={achievementPin === 2 ? '#0E172E' : '#FBBF24'}
                  stroke="none"
                />
              </g>
            )}
          </g>
        </g>

        {/* ================= FLOATING COMPANION / DRONE ================= */}
        {(companion > 0 || accessory === 3) && (
          <g className={animated ? 'sb-drone-orbit' : undefined}>
            <circle cx="174" cy="108" r="18" fill={`url(#${gId('glow')})`} opacity="0.55" />
            {companion === 2 ? (
              /* Neural Companion */
              <g>
                <ellipse
                  cx="174"
                  cy="108"
                  rx="13"
                  ry="5"
                  transform="rotate(-24 174 108)"
                  fill="none"
                  stroke={glowCol.highlight}
                  strokeWidth="1.4"
                />
                <circle cx="174" cy="108" r="7.5" fill="#131E3D" stroke={glowCol.highlight} strokeWidth="2" />
                <circle cx="174" cy="108" r="3.2" fill="#F8FAFC" />
              </g>
            ) : (
              /* Orbit / Shoulder Drone */
              <g>
                <path d="M162 108 H186" stroke="#64748B" strokeWidth="2" />
                <circle cx="174" cy="108" r="8.5" fill="#17223B" stroke={glowCol.highlight} strokeWidth="2" />
                <circle cx="174" cy="108" r="3.4" fill={glowCol.highlight} />
              </g>
            )}
          </g>
        )}

        {/* ================= HOLOGRAPHIC DISPLAY / DIGITAL SHIELD ================= */}
        {holoDisplay === 1 && (
          <g className={animated ? 'sb-holo-pulse' : undefined}>
            <rect
              x="16"
              y="140"
              width="48"
              height="34"
              rx="6"
              fill="#0A1B33"
              fillOpacity="0.82"
              stroke={glowCol.highlight}
              strokeWidth="1.6"
            />
            <line x1="23" y1="150" x2="50" y2="150" stroke={glowCol.highlight} strokeWidth="2" strokeLinecap="round" />
            <line x1="23" y1="157" x2="57" y2="157" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" />
            <line x1="23" y1="164" x2="44" y2="164" stroke="#64F4C3" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {holoDisplay === 2 && (
          <g className={animated ? 'sb-holo-pulse' : undefined}>
            <path
              d="M28 136 L58 144 V166 C58 180 46 190 28 195 C14 190 4 180 4 166 V144 Z"
              fill={glowCol.base}
              fillOpacity="0.24"
              stroke={glowCol.highlight}
              strokeWidth="2"
            />
            <path d="M28 148 L42 154 V166 C42 174 35 180 28 183" fill="none" stroke="#F8FAFC" strokeOpacity="0.6" strokeWidth="1.4" />
          </g>
        )}

        {/* ================= NECK & HEAD ASSEMBLY ================= */}
        <g transform={headTransform} className={animated ? 'sb-head-nod' : undefined}>
          {/* Neck */}
          <path
            d="M100 94 V116 Q110 121 120 116 V94 Z"
            fill={`url(#${gId('skin')})`}
            stroke={line}
            strokeWidth="2.2"
          />
          {/* Chin Shadow on Neck */}
          <path d="M101 96 Q110 104 119 96 L119 103 Q110 109 101 103 Z" fill="#090F1E" opacity="0.28" />

          {/* Ears */}
          <ellipse cx="83" cy="70" rx="5.5" ry="8" fill={skin.mid} stroke={line} strokeWidth="2" />
          <ellipse cx="137" cy="70" rx="5.5" ry="8" fill={skin.mid} stroke={line} strokeWidth="2" />

          {/* Head / Jaw Contour */}
          <path d={getJawPath(faceShape)} fill={`url(#${gId('skin')})`} stroke={line} strokeWidth="2.2" />

          {/* Nose Bridge & Subtle Cheek Warmth */}
          <path d="M110 64 L108 75 L112 76" fill="none" stroke={skin.shadow} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="94" cy="77" rx="4.8" ry="2.4" fill={skin.blush} opacity="0.28" />
          <ellipse cx="126" cy="77" rx="4.8" ry="2.4" fill={skin.blush} opacity="0.28" />

          {/* Facial Hair */}
          {facialHair === 1 && (
            <path
              d="M90 79 Q110 98 130 79 C128 92, 120 97, 110 98 C100 97, 92 92, 90 79 Z"
              fill={hair.shadow}
              opacity="0.28"
            />
          )}
          {facialHair === 2 && (
            <path
              d="M87 74 C88 90, 98 99, 110 99 C122 99, 132 90, 133 74 L129 82 C124 89, 117 91, 110 91 C103 91, 96 89, 91 82 Z"
              fill={`url(#${gId('hair')})`}
              stroke={line}
              strokeWidth="1.5"
            />
          )}
          {facialHair === 3 && (
            <path
              d="M102 88 Q110 85 118 88 L116 98 Q110 101 104 98 Z"
              fill={`url(#${gId('hair')})`}
              stroke={line}
              strokeWidth="1.4"
            />
          )}

          {/* Eyes (Animated Blinking) */}
          <g className={animated ? 'sb-char-blink' : undefined}>
            {eyeStyle === 0 && (
              /* 0: Expressive */
              <>
                <ellipse cx="98" cy="66" rx="4.6" ry="4.4" fill="#F8FAFC" />
                <ellipse cx="122" cy="66" rx="4.6" ry="4.4" fill="#F8FAFC" />
                <circle cx="98.5" cy="66.2" r="3.4" fill={eyeHex} />
                <circle cx="122.5" cy="66.2" r="3.4" fill={eyeHex} />
                <circle cx="98.5" cy="66.4" r="1.5" fill="#090F1E" />
                <circle cx="122.5" cy="66.4" r="1.5" fill="#090F1E" />
                <circle cx="99.8" cy="64.8" r="1.1" fill="#FFFFFF" />
                <circle cx="123.8" cy="64.8" r="1.1" fill="#FFFFFF" />
                <path d="M92.5 63.5 Q98 60 103.5 63.5 M116.5 63.5 Q122 60 127.5 63.5" fill="none" stroke={line} strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}
            {eyeStyle === 1 && (
              /* 1: Focused */
              <>
                <rect x="93" y="63.5" width="10" height="5" rx="2.5" fill="#F8FAFC" />
                <rect x="117" y="63.5" width="10" height="5" rx="2.5" fill="#F8FAFC" />
                <circle cx="98.5" cy="66" r="2.7" fill={eyeHex} />
                <circle cx="122.5" cy="66" r="2.7" fill={eyeHex} />
                <path d="M92 63 L104 63.8 M116 63.8 L128 63" fill="none" stroke={line} strokeWidth="2" strokeLinecap="round" />
              </>
            )}
            {eyeStyle === 2 && (
              /* 2: Bright */
              <>
                <circle cx="98" cy="66" r="5" fill="#F8FAFC" />
                <circle cx="122" cy="66" r="5" fill="#F8FAFC" />
                <circle cx="98.4" cy="66" r="3.8" fill={eyeHex} />
                <circle cx="122.4" cy="66" r="3.8" fill={eyeHex} />
                <circle cx="98.4" cy="66.2" r="1.6" fill="#090F1E" />
                <circle cx="122.4" cy="66.2" r="1.6" fill="#090F1E" />
                <circle cx="100" cy="64.3" r="1.4" fill="#FFFFFF" />
                <circle cx="124" cy="64.3" r="1.4" fill="#FFFFFF" />
              </>
            )}
          </g>

          {/* Eyebrows */}
          <g fill="none" stroke={hair.shadow} strokeLinecap="round">
            {eyebrowStyle === 0 && (
              <path d="M92 58 Q98 56 104 58 M116 58 Q122 56 128 58" strokeWidth="2" />
            )}
            {eyebrowStyle === 1 && (
              <path d="M92 59 Q98 54 104 58 M116 58 Q122 54 128 59" strokeWidth="1.9" />
            )}
            {eyebrowStyle === 2 && (
              <path d="M92 57 L104 59 M116 59 L128 57" strokeWidth="2.1" />
            )}
            {eyebrowStyle === 3 && (
              <path d="M91 57 Q98 55 105 57.5 M115 57.5 Q122 55 129 57" strokeWidth="3.1" />
            )}
          </g>

          {/* Expressions (Mouth) */}
          <g fill="none" stroke={line} strokeLinecap="round" strokeLinejoin="round">
            {expression === 0 && (
              /* Confident Smile */
              <path d="M103 83 Q110 87 117 83" strokeWidth="2" />
            )}
            {expression === 1 && (
              /* Warm Grin */
              <path d="M102 82 Q110 90 118 82 Z" fill="#F8FAFC" strokeWidth="1.8" />
            )}
            {expression === 2 && (
              /* Focused */
              <path d="M104 84 H116" strokeWidth="2" />
            )}
            {expression === 3 && (
              /* Curious */
              <path d="M104 84 Q111 82 117 85" strokeWidth="2" />
            )}
          </g>

          {/* FRONT HAIR LAYER (10 Distinct Hairstyles) */}
          <g fill={`url(#${gId('hair')})`} stroke={line} strokeWidth="2.1" strokeLinejoin="round">
            {hairStyle === 0 && (
              /* 0: Short Straight */
              <path d="M82 64 C78 36, 98 28, 112 28 C128 28, 142 38, 138 64 L132 48 L120 55 L112 46 L98 56 L88 49 Z" />
            )}
            {hairStyle === 1 && (
              /* 1: Curly */
              <path d="M81 66 C72 52, 76 34, 92 31 C98 22, 120 21, 128 31 C144 33, 148 52, 139 66 C134 55, 126 52, 120 56 C114 48, 104 48, 98 56 C92 52, 86 55, 81 66 Z" />
            )}
            {hairStyle === 2 && (
              /* 2: Long Straight Crown */
              <path d="M82 65 C79 34, 98 28, 110 28 C122 28, 141 34, 138 65 L131 46 C119 52, 101 52, 89 46 Z" />
            )}
            {hairStyle === 3 && (
              /* 3: Textured Short */
              <path d="M82 62 L77 45 L89 47 L95 27 L107 40 L118 24 L126 42 L141 37 L138 62 L127 50 L110 53 L93 50 Z" />
            )}
            {hairStyle === 4 && (
              /* 4: Wavy */
              <path d="M81 65 C77 36, 98 28, 110 28 C124 28, 143 36, 139 65 C132 52, 124 46, 114 52 C104 58, 96 46, 81 65 Z" />
            )}
            {hairStyle === 5 && (
              /* 5: Braided Crown */
              <path d="M82 64 C80 35, 98 28, 110 28 C122 28, 140 35, 138 64 L129 47 L110 51 L91 47 Z" />
            )}
            {hairStyle === 6 && (
              /* 6: Layered */
              <path d="M81 68 C78 36, 98 28, 112 28 C126 28, 142 36, 139 68 L131 49 L118 57 L108 46 L94 58 Z" />
            )}
            {hairStyle === 7 && (
              /* 7: Ponytail Front */
              <path d="M82 62 C80 34, 98 28, 110 28 C124 28, 140 35, 138 62 C126 48, 116 45, 102 49 C93 52, 87 56, 82 62 Z" />
            )}
            {hairStyle === 8 && (
              /* 8: High Bun Front */
              <path d="M82 62 C81 35, 98 30, 110 30 C122 30, 139 35, 138 62 C126 47, 94 47, 82 62 Z" />
            )}
            {hairStyle === 9 && (
              /* 9: Side-Parted */
              <path d="M82 63 C79 34, 96 27, 112 27 C129 27, 141 38, 138 63 C128 48, 116 42, 92 58 Z" />
            )}
            {/* Subtle Hair Specular Highlight */}
            <path
              d="M94 37 Q110 32 126 37"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          {/* Glasses / Visor */}
          {glasses === 1 && (
            <g fill="none" stroke="#F8FAFC" strokeWidth="2">
              <circle cx="98" cy="66" r="8.2" />
              <circle cx="122" cy="66" r="8.2" />
              <path d="M106.2 66 H113.8" />
            </g>
          )}
          {glasses === 2 && (
            <g>
              <rect
                x="87"
                y="60"
                width="46"
                height="12"
                rx="4.5"
                fill={glowCol.highlight}
                fillOpacity="0.32"
                stroke={glowCol.highlight}
                strokeWidth="1.9"
              />
              <path d="M92 65 H103" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.4" />
            </g>
          )}
          {glasses === 3 && (
            <g fill="none" stroke="#CBD5E1" strokeWidth="2">
              <rect x="89" y="60.5" width="18" height="11" rx="2.5" />
              <rect x="113" y="60.5" width="18" height="11" rx="2.5" />
              <path d="M107 65 H113" />
            </g>
          )}

          {/* Hats / Caps */}
          {hat === 1 && (
            <g stroke={line} strokeWidth="2">
              <path d="M81 51 C82 32, 138 32, 139 51 Z" fill={`url(#${gId('coat')})`} />
              <path d="M80 50 Q114 44 146 53 L135 55 Q108 50 80 50 Z" fill={`url(#${gId('sec')})`} />
            </g>
          )}
          {hat === 2 && (
            <g stroke={line} strokeWidth="2">
              <path d="M82 52 C84 28, 136 28, 138 52 Z" fill="#6F442E" />
              <path d="M74 52 Q110 44 146 52 Q110 58 74 52 Z" fill="#925D3F" />
              <circle cx="110" cy="43" r="3" fill="#FBBF24" stroke="none" />
            </g>
          )}

          {/* Headphones */}
          {headphones === 1 && (
            <g stroke={line} strokeWidth="2">
              <path
                d="M80 62 C80 28, 140 28, 140 62"
                fill="none"
                stroke={secondary.highlight}
                strokeWidth="5"
              />
              <rect x="74" y="57" width="10" height="20" rx="4.5" fill={`url(#${gId('coat')})`} />
              <rect x="136" y="57" width="10" height="20" rx="4.5" fill={`url(#${gId('coat')})`} />
            </g>
          )}
          {headphones === 2 && (
            <g stroke={line} strokeWidth="1.9">
              <path
                d="M81 62 C82 30, 138 30, 139 62"
                fill="none"
                stroke={glowCol.highlight}
                strokeWidth="3.6"
              />
              <rect x="75" y="58" width="9" height="17" rx="3.5" fill="#17223B" stroke={glowCol.highlight} />
              <rect x="136" y="58" width="9" height="17" rx="3.5" fill="#17223B" stroke={glowCol.highlight} />
              <path d="M136 72 L123 79" stroke={glowCol.highlight} strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
});
