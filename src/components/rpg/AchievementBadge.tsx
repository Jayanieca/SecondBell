import { CheckCircle2, Lock, Sparkles, Star } from 'lucide-react';
import type { AchievementDef } from '../../types/curriculum';

interface AchievementBadgeProps {
  achievement: AchievementDef;
  unlocked: boolean;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
}

const RARITY_THEMES = {
  Common: {
    badgeBg: '#131D33',
    border: '#475569',
    accent: '#94A3B8',
    glow: 'rgba(148, 163, 184, 0.15)',
    label: 'text-[#94A3B8]',
    borderStyle: 'border-[#475569]/40',
  },
  Uncommon: {
    badgeBg: '#0E2824',
    border: '#10B981',
    accent: '#64F4C3',
    glow: 'rgba(100, 244, 195, 0.25)',
    label: 'text-[#64F4C3]',
    borderStyle: 'border-[#10B981]/50',
  },
  Rare: {
    badgeBg: '#0F253D',
    border: '#0EA5E9',
    accent: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.25)',
    label: 'text-[#22D3EE]',
    borderStyle: 'border-[#0EA5E9]/50',
  },
  Epic: {
    badgeBg: '#231438',
    border: '#8B5CF6',
    accent: '#C084FC',
    glow: 'rgba(139, 92, 246, 0.3)',
    label: 'text-[#C084FC]',
    borderStyle: 'border-[#8B5CF6]/55',
  },
  Legendary: {
    badgeBg: '#2B200E',
    border: '#F59E0B',
    accent: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.35)',
    label: 'text-[#FBBF24]',
    borderStyle: 'border-[#FBBF24]/70',
  },
};

function CrystalBadgeEmblem({
  id,
  unlocked,
  rarity = 'Common',
}: {
  id: string;
  unlocked: boolean;
  rarity?: keyof typeof RARITY_THEMES;
}) {
  const theme = RARITY_THEMES[rarity] ?? RARITY_THEMES.Common;
  const stroke = unlocked ? theme.border : '#475569';
  const accent = unlocked ? theme.accent : '#334155';
  const bg = unlocked ? theme.badgeBg : '#0A101D';

  return (
    <div className="relative flex items-center justify-center">
      {unlocked && (
        <div
          className="absolute inset-0 rounded-full blur-md"
          style={{ background: theme.glow }}
          aria-hidden="true"
        />
      )}
      <svg viewBox="0 0 54 54" className="relative h-14 w-14 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`badge-grad-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={unlocked ? theme.accent : '#334155'} stopOpacity={unlocked ? 0.3 : 0.1} />
            <stop offset="100%" stopColor={bg} />
          </linearGradient>
        </defs>

        {/* Outer Faceted Shield Octagon */}
        <polygon
          points="27,3 47,11 51,31 38,49 16,49 3,31 7,11"
          fill={`url(#badge-grad-${id})`}
          stroke={stroke}
          strokeWidth="2.2"
        />

        {/* Inner Facet Lines */}
        <polygon
          points="27,9 41,15 44,30 34,43 20,43 10,30 13,15"
          fill="none"
          stroke={accent}
          strokeWidth="1.2"
          strokeDasharray={unlocked ? undefined : '2 3'}
          opacity={unlocked ? 0.8 : 0.4}
        />

        {/* Heraldic Emblem Graphic based on Achievement Key */}
        {rarity === 'Legendary' || id === 'citadel-champion' ? (
          <g stroke={unlocked ? '#FBBF24' : '#64748B'} strokeWidth="2" fill="none">
            <path d="M17 33L21 19L27 25L33 19L37 33Z" fill={unlocked ? '#FBBF24' : 'none'} fillOpacity="0.4" />
            <circle cx="27" cy="18" r="2.5" fill={unlocked ? '#64F4C3' : '#64748B'} />
            <line x1="16" y1="36" x2="38" y2="36" stroke={unlocked ? '#64F4C3' : '#64748B'} strokeWidth="2.4" />
          </g>
        ) : id === 'array-master' || id === 'logic-architect' ? (
          <g stroke={accent} strokeWidth="1.8" fill="none">
            <rect x="15" y="20" width="6" height="14" rx="1.5" />
            <rect x="24" y="16" width="6" height="18" rx="1.5" />
            <rect x="33" y="22" width="6" height="12" rx="1.5" />
          </g>
        ) : id === 'neural-navigator' ? (
          <g stroke={accent} strokeWidth="1.8" fill="none">
            <circle cx="19" cy="27" r="3.2" fill={stroke} />
            <circle cx="35" cy="19" r="3.2" fill={accent} />
            <circle cx="35" cy="35" r="3.2" fill={accent} />
            <line x1="22" y1="26" x2="32" y2="20" />
            <line x1="22" y1="28" x2="32" y2="34" />
          </g>
        ) : id === 'systems-scholar' ? (
          <g stroke={accent} strokeWidth="1.8" fill="none">
            <circle cx="27" cy="27" r="7" />
            <circle cx="27" cy="27" r="2.5" fill={stroke} />
            <line x1="27" y1="16" x2="27" y2="20" />
            <line x1="27" y1="34" x2="27" y2="38" />
            <line x1="16" y1="27" x2="20" y2="27" />
            <line x1="34" y1="27" x2="38" y2="27" />
          </g>
        ) : (
          <g stroke={accent} strokeWidth="2" fill="none">
            <path d="M27 16C21 16 19 21 19 27V33H35V27C35 21 33 16 27 16Z" />
            <circle cx="27" cy="36" r="2.2" fill={stroke} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function AchievementBadge({
  achievement,
  unlocked,
  isFavourite = false,
  onToggleFavourite,
}: AchievementBadgeProps) {
  const rarity = achievement.rarity ?? 'Common';
  const theme = RARITY_THEMES[rarity] ?? RARITY_THEMES.Common;

  return (
    <div
      className={`sb-card relative flex flex-col justify-between p-5 transition-all duration-200 ${
        unlocked
          ? `${theme.borderStyle} hover:shadow-lg hover:shadow-[${theme.glow}]`
          : 'opacity-65 hover:opacity-85'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <CrystalBadgeEmblem id={achievement.id} unlocked={unlocked} rarity={rarity} />

          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider">
              <span className={theme.label}>{rarity}</span>
              <span className="text-[#A8B3CF]">·</span>
              <span className="text-[#A8B3CF]">{achievement.category}</span>
            </div>

            {onToggleFavourite && unlocked && (
              <button
                type="button"
                onClick={onToggleFavourite}
                title={isFavourite ? 'Remove from passport showcase' : 'Pin to passport showcase'}
                className="mt-1 rounded-lg p-1 text-[#A8B3CF] transition-colors hover:text-[#FBBF24]"
                aria-label={isFavourite ? 'Unpin favourite' : 'Pin as favourite'}
              >
                <Star className={`h-4 w-4 ${isFavourite ? 'fill-[#FBBF24] text-[#FBBF24]' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <h3 className="mt-4 text-base font-bold text-[#F8FAFC]">{achievement.title}</h3>
        <p className="mt-1.5 mb-0 text-xs text-[#A8B3CF] leading-relaxed">{achievement.description}</p>

        {achievement.unlockCondition && !unlocked && (
          <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-[#A8B3CF]/15 bg-[#080D1A]/60 p-2.5 text-[11px] text-[#A8B3CF]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#A8B3CF] mt-0.5" />
            <span>{achievement.unlockCondition}</span>
          </div>
        )}

        {achievement.associatedSkill && (
          <div className="mt-3 text-[11px] text-[#A8B3CF]">
            <span className="font-semibold text-[#F8FAFC]">Skill:</span> {achievement.associatedSkill}
          </div>
        )}

        {achievement.cosmeticReward && (
          <div className="mt-1 flex items-center gap-1 text-[11px] text-[#64F4C3]">
            <Sparkles className="h-3 w-3" />
            <span>Cosmetic: {achievement.cosmeticReward}</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#A8B3CF]/10 pt-3 font-mono text-xs">
        <span className={unlocked ? theme.label : 'text-[#A8B3CF]'}>
          {achievement.xpBonusLabel}
        </span>
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            unlocked ? 'text-[#64F4C3]' : 'text-[#A8B3CF]'
          }`}
        >
          {unlocked ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Unlocked
            </>
          ) : (
            'Locked'
          )}
        </span>
      </div>
    </div>
  );
}
