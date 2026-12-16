import { Check, Eye, Heart, Lock, Sparkles } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  BACKPACK_OPTIONS,
  BODY_STYLES,
  CAPE_OPTIONS,
  COMPANION_OPTIONS,
  EYEBROW_STYLES,
  EYE_COLOURS,
  EYE_STYLES,
  EXPRESSIONS,
  FACE_SHAPES,
  FACIAL_HAIR_OPTIONS,
  GLASSES_OPTIONS,
  HAIR_COLOURS,
  HAIRSTYLES,
  HAT_OPTIONS,
  HEADPHONES_OPTIONS,
  HOLO_DISPLAY_OPTIONS,
  OUTFIT_COLOURS,
  OUTFIT_STYLES,
  PIN_OPTIONS,
  SHOE_STYLES,
  SKIN_TONES,
  WARDROBE_CATALOG,
  WATCH_OPTIONS,
} from '../../hooks/useUserProfile';
import type { UserProfile } from '../../types/curriculum';
import type { CharacterCameraFocus } from '../artwork/CharacterPortrait';
import {
  EYE_SWATCH_HEX,
  HAIR_PALETTES,
  OUTFIT_COLOR_PALETTES,
  SKIN_PALETTES,
} from './CharacterRenderer';

export type CustomiseCategory =
  | 'base'
  | 'hair'
  | 'face'
  | 'outfit'
  | 'colours'
  | 'footwear'
  | 'accessories'
  | 'wardrobe';

export const CUSTOMISE_CATEGORIES: Array<{
  id: CustomiseCategory;
  label: string;
  focus: CharacterCameraFocus;
}> = [
  { id: 'base', label: 'Base', focus: 'full' },
  { id: 'hair', label: 'Hair', focus: 'head' },
  { id: 'face', label: 'Face', focus: 'face' },
  { id: 'outfit', label: 'Outfit', focus: 'torso' },
  { id: 'colours', label: 'Colours', focus: 'torso' },
  { id: 'footwear', label: 'Footwear', focus: 'feet' },
  { id: 'accessories', label: 'Accessories', focus: 'accessory' },
  { id: 'wardrobe', label: 'Wardrobe', focus: 'full' },
];

interface CharacterCustomiseDeckProps {
  draft: UserProfile;
  activeCategory: CustomiseCategory;
  onSelectCategory: (cat: CustomiseCategory, focus: CharacterCameraFocus) => void;
  onUpdateAppearance: (patch: Partial<UserProfile>, focus?: CharacterCameraFocus) => void;
  previewWardrobeId: string | null;
  onPreviewLockedWardrobe: (id: string | null) => void;
  onEquipWardrobe: (id: string) => void;
  onToggleFavouriteWardrobe: (id: string) => void;
  wardrobeFilter?: 'all' | 'owned' | 'locked' | 'favourites';
  onChangeWardrobeFilter?: (f: 'all' | 'owned' | 'locked' | 'favourites') => void;
  compact?: boolean;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58;
}

function TileGrid({
  label,
  options,
  selectedIndex,
  onSelect,
}: {
  label: string;
  options: readonly string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#F8FAFC]">{label}</span>
        <span className="truncate font-mono text-[11px] text-[#64F4C3]">{options[selectedIndex]}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {options.map((opt, idx) => {
          const active = selectedIndex === idx;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(idx)}
              className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition-all sm:min-h-[38px] ${
                active
                  ? 'border-[#64F4C3] bg-[#132445] text-[#F8FAFC] shadow-[0_0_14px_-4px_rgba(100,244,195,0.45)]'
                  : 'border-[#A8B3CF]/16 bg-[#0A1124]/80 text-[#A8B3CF] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]'
              }`}
            >
              <span className="line-clamp-1">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SwatchRow({
  label,
  names,
  hexes,
  selectedIndex,
  onSelect,
}: {
  label: string;
  names: readonly string[];
  hexes: readonly string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#F8FAFC]">{label}</span>
        <span className="truncate font-mono text-[11px] text-[#22D3EE]">{names[selectedIndex]}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {names.map((name, idx) => {
          const active = selectedIndex === idx;
          const color = hexes[idx] ?? '#64F4C3';
          const lightSwatch = isLightHex(color);
          return (
            <button
              key={name}
              type="button"
              aria-label={`${label}: ${name}`}
              aria-pressed={active}
              title={name}
              onClick={() => onSelect(idx)}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform sm:h-9 sm:w-9 ${
                active
                  ? 'scale-105 border-[#F8FAFC] ring-2 ring-[#64F4C3]/80'
                  : 'border-[#A8B3CF]/40 hover:scale-105 hover:border-[#F8FAFC]/80'
              }`}
              style={{ backgroundColor: color }}
            >
              {active && (
                <Check
                  className={`h-4 w-4 ${
                    lightSwatch
                      ? 'text-[#050A14]'
                      : 'text-[#FFFFFF] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CharacterCustomiseDeck({
  draft,
  activeCategory,
  onSelectCategory,
  onUpdateAppearance,
  previewWardrobeId,
  onPreviewLockedWardrobe,
  onEquipWardrobe,
  onToggleFavouriteWardrobe,
  wardrobeFilter = 'all',
  onChangeWardrobeFilter,
  compact = false,
}: CharacterCustomiseDeckProps) {
  const skinHexes = SKIN_PALETTES.map((p) => p.base);
  const hairHexes = HAIR_PALETTES.map((p) => p.base);
  const outfitHexes = OUTFIT_COLOR_PALETTES.map((p) => p.hex);
  const favs = draft.wardrobeFavourites ?? [];

  const filteredWardrobe = WARDROBE_CATALOG.filter((item) => {
    const unlocked = draft.wardrobeUnlocked.includes(item.id);
    if (wardrobeFilter === 'owned') return unlocked;
    if (wardrobeFilter === 'locked') return !unlocked;
    if (wardrobeFilter === 'favourites') return favs.includes(item.id);
    return true;
  });

  return (
    <div className="flex h-full flex-col">
      {/* Category Selector Tabs */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-[#A8B3CF]/14"
        role="tablist"
        aria-label="Appearance customisation categories"
      >
        {CUSTOMISE_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(cat.id, cat.focus)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#64F4C3] bg-[#132645] text-[#64F4C3]'
                  : 'border-[#A8B3CF]/15 bg-[#091022]/85 text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Category Body */}
      <div
        className={`mt-3.5 flex-1 space-y-5 overflow-y-auto pr-1 ${
          compact ? 'max-h-[40dvh]' : 'max-h-[430px]'
        }`}
      >
        {activeCategory === 'base' && (
          <>
            <TileGrid
              label="Body Presentation"
              options={BODY_STYLES}
              selectedIndex={draft.bodyStyle}
              onSelect={(idx) => onUpdateAppearance({ bodyStyle: idx }, 'full')}
            />
            <TileGrid
              label="Face Shape"
              options={FACE_SHAPES}
              selectedIndex={draft.faceShape}
              onSelect={(idx) => onUpdateAppearance({ faceShape: idx }, 'face')}
            />
            <SwatchRow
              label="Skin Tone"
              names={SKIN_TONES}
              hexes={skinHexes}
              selectedIndex={draft.skin}
              onSelect={(idx) => onUpdateAppearance({ skin: idx }, 'face')}
            />
          </>
        )}

        {activeCategory === 'hair' && (
          <>
            <TileGrid
              label="Hairstyle"
              options={HAIRSTYLES}
              selectedIndex={draft.style}
              onSelect={(idx) => onUpdateAppearance({ style: idx }, 'head')}
            />
            <SwatchRow
              label="Hair Colour"
              names={HAIR_COLOURS}
              hexes={hairHexes}
              selectedIndex={draft.hair}
              onSelect={(idx) => onUpdateAppearance({ hair: idx }, 'head')}
            />
          </>
        )}

        {activeCategory === 'face' && (
          <>
            <TileGrid
              label="Eye Shape"
              options={EYE_STYLES}
              selectedIndex={draft.eyeStyle}
              onSelect={(idx) => onUpdateAppearance({ eyeStyle: idx }, 'face')}
            />
            <SwatchRow
              label="Eye Colour"
              names={EYE_COLOURS}
              hexes={EYE_SWATCH_HEX}
              selectedIndex={draft.eyeColour}
              onSelect={(idx) => onUpdateAppearance({ eyeColour: idx }, 'face')}
            />
            <TileGrid
              label="Eyebrow Style"
              options={EYEBROW_STYLES}
              selectedIndex={draft.eyebrowStyle ?? 0}
              onSelect={(idx) => onUpdateAppearance({ eyebrowStyle: idx }, 'face')}
            />
            <TileGrid
              label="Facial Expression"
              options={EXPRESSIONS}
              selectedIndex={draft.expression ?? 0}
              onSelect={(idx) => onUpdateAppearance({ expression: idx }, 'face')}
            />
            <TileGrid
              label="Facial Hair"
              options={FACIAL_HAIR_OPTIONS}
              selectedIndex={draft.facialHair ?? 0}
              onSelect={(idx) => onUpdateAppearance({ facialHair: idx }, 'face')}
            />
            <TileGrid
              label="Eyewear"
              options={GLASSES_OPTIONS}
              selectedIndex={draft.glasses}
              onSelect={(idx) => onUpdateAppearance({ glasses: idx }, 'face')}
            />
          </>
        )}

        {activeCategory === 'outfit' && (
          <>
            <TileGrid
              label="Outfit Style"
              options={OUTFIT_STYLES}
              selectedIndex={draft.outfitStyle}
              onSelect={(idx) => onUpdateAppearance({ outfitStyle: idx }, 'torso')}
            />
            <SwatchRow
              label="Primary Outfit Colour"
              names={OUTFIT_COLOURS}
              hexes={outfitHexes}
              selectedIndex={draft.coat}
              onSelect={(idx) => onUpdateAppearance({ coat: idx }, 'torso')}
            />
          </>
        )}

        {activeCategory === 'colours' && (
          <>
            <SwatchRow
              label="Primary Outfit Colour"
              names={OUTFIT_COLOURS}
              hexes={outfitHexes}
              selectedIndex={draft.coat}
              onSelect={(idx) => onUpdateAppearance({ coat: idx }, 'torso')}
            />
            <SwatchRow
              label="Secondary Trim & Collar"
              names={OUTFIT_COLOURS}
              hexes={outfitHexes}
              selectedIndex={draft.secondaryColor ?? 5}
              onSelect={(idx) => onUpdateAppearance({ secondaryColor: idx }, 'torso')}
            />
            <SwatchRow
              label="Footwear Colour"
              names={OUTFIT_COLOURS}
              hexes={outfitHexes}
              selectedIndex={draft.shoeColor ?? 4}
              onSelect={(idx) => onUpdateAppearance({ shoeColor: idx }, 'feet')}
            />
            <SwatchRow
              label="Glowing Tech & Accessory Glow"
              names={OUTFIT_COLOURS}
              hexes={outfitHexes}
              selectedIndex={draft.glowColor ?? 0}
              onSelect={(idx) => onUpdateAppearance({ glowColor: idx }, 'accessory')}
            />
          </>
        )}

        {activeCategory === 'footwear' && (
          <>
            <TileGrid
              label="Footwear Style"
              options={SHOE_STYLES}
              selectedIndex={draft.shoeStyle}
              onSelect={(idx) => onUpdateAppearance({ shoeStyle: idx }, 'feet')}
            />
            <SwatchRow
              label="Footwear Colour"
              names={OUTFIT_COLOURS}
              hexes={outfitHexes}
              selectedIndex={draft.shoeColor ?? 4}
              onSelect={(idx) => onUpdateAppearance({ shoeColor: idx }, 'feet')}
            />
          </>
        )}

        {activeCategory === 'accessories' && (
          <>
            <TileGrid
              label="Glasses & Visor"
              options={GLASSES_OPTIONS}
              selectedIndex={draft.glasses}
              onSelect={(idx) => onUpdateAppearance({ glasses: idx }, 'face')}
            />
            <TileGrid
              label="Headphones"
              options={HEADPHONES_OPTIONS}
              selectedIndex={draft.headphones}
              onSelect={(idx) => onUpdateAppearance({ headphones: idx }, 'head')}
            />
            <TileGrid
              label="Cap & Headwear"
              options={HAT_OPTIONS}
              selectedIndex={draft.hat ?? 0}
              onSelect={(idx) => onUpdateAppearance({ hat: idx }, 'head')}
            />
            <TileGrid
              label="Backpack"
              options={BACKPACK_OPTIONS}
              selectedIndex={draft.backpack}
              onSelect={(idx) => onUpdateAppearance({ backpack: idx }, 'torso')}
            />
            <TileGrid
              label="Digital Watch"
              options={WATCH_OPTIONS}
              selectedIndex={draft.watch ?? 0}
              onSelect={(idx) => onUpdateAppearance({ watch: idx }, 'accessory')}
            />
            <TileGrid
              label="Floating Companion"
              options={COMPANION_OPTIONS}
              selectedIndex={draft.companion ?? 0}
              onSelect={(idx) => onUpdateAppearance({ companion: idx }, 'accessory')}
            />
            <TileGrid
              label="Holographic Display"
              options={HOLO_DISPLAY_OPTIONS}
              selectedIndex={draft.holoDisplay ?? 0}
              onSelect={(idx) => onUpdateAppearance({ holoDisplay: idx }, 'accessory')}
            />
            <TileGrid
              label="Cape"
              options={CAPE_OPTIONS}
              selectedIndex={draft.cape ?? 0}
              onSelect={(idx) => onUpdateAppearance({ cape: idx }, 'full')}
            />
            <TileGrid
              label="Achievement Pin"
              options={PIN_OPTIONS}
              selectedIndex={draft.achievementPin ?? 0}
              onSelect={(idx) => onUpdateAppearance({ achievementPin: idx }, 'torso')}
            />
            <TileGrid
              label="Signature Gear"
              options={ACCESSORY_OPTIONS}
              selectedIndex={draft.accessory}
              onSelect={(idx) => onUpdateAppearance({ accessory: idx }, 'accessory')}
            />
          </>
        )}

        {activeCategory === 'wardrobe' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#A8B3CF]">
                {draft.wardrobeUnlocked.length} / {WARDROBE_CATALOG.length} unlocked
              </span>
              {onChangeWardrobeFilter && (
                <div className="flex items-center gap-1">
                  {(['all', 'owned', 'locked', 'favourites'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onChangeWardrobeFilter(f)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-medium capitalize transition-colors ${
                        wardrobeFilter === f
                          ? 'bg-[#64F4C3] text-[#050A14]'
                          : 'bg-[#0C1428] text-[#A8B3CF] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredWardrobe.length === 0 ? (
              <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080E1E]/75 p-4 text-center text-xs text-[#A8B3CF]">
                No wardrobe items match this filter yet.
              </div>
            ) : (
              <div className="space-y-2">
                {filteredWardrobe.map((item) => {
                  const unlocked = draft.wardrobeUnlocked.includes(item.id);
                  const equipped = draft.equippedWardrobeId === item.id;
                  const previewing = previewWardrobeId === item.id;
                  const isFav = favs.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3 text-xs transition-colors ${
                        equipped
                          ? 'border-[#64F4C3]/75 bg-[#12263F]'
                          : previewing
                          ? 'border-[#FBBF24]/75 bg-[#1E1A12]'
                          : 'border-[#A8B3CF]/15 bg-[#080E1E]/85'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                            {unlocked ? (
                              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#64F4C3]" />
                            ) : (
                              <Lock className="h-3.5 w-3.5 shrink-0 text-[#A8B3CF]" />
                            )}
                            <span className="truncate">{item.name}</span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#A8B3CF]">
                            {item.world} · {item.slot}
                          </div>
                          <div className="mt-1 text-[11px] text-[#94A3B8]">{item.unlockHint}</div>
                        </div>

                        <button
                          type="button"
                          aria-label={isFav ? `Remove ${item.name} from favourites` : `Favourite ${item.name}`}
                          onClick={() => onToggleFavouriteWardrobe(item.id)}
                          className="shrink-0 rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#16223F] hover:text-[#F8FAFC]"
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              isFav ? 'fill-[#FB7185] text-[#FB7185]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-end gap-2">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => onEquipWardrobe(item.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                              equipped
                                ? 'bg-[#64F4C3] text-[#050A14]'
                                : 'border border-[#64F4C3]/50 bg-[#0E1B33] text-[#64F4C3] hover:bg-[#142A4C]'
                            }`}
                          >
                            {equipped ? (
                              <>
                                <Check className="h-3 w-3" /> Equipped
                              </>
                            ) : (
                              'Equip Reward'
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onPreviewLockedWardrobe(previewing ? null : item.id)
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                              previewing
                                ? 'bg-[#FBBF24] text-[#050A14]'
                                : 'border border-[#A8B3CF]/25 bg-[#101931] text-[#CBD5E1] hover:border-[#FBBF24]/60 hover:text-[#FDE68A]'
                            }`}
                          >
                            <Eye className="h-3 w-3" />
                            <span>{previewing ? 'Stop Preview' : 'Preview Look'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
