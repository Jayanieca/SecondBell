import { useMemo, useState } from 'react';
import { Award, Star } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/loadCurriculum';
import type { AchievementCategory, AchievementRarity, UserProfile } from '../../types/curriculum';
import { AchievementBadge } from '../rpg/AchievementBadge';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/LoadingSkeleton';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface AchievementsPageProps {
  user: UserProfile;
  onToggleFavourite?: (achievementId: string) => void;
}

const CATEGORIES: Array<'All' | AchievementCategory> = [
  'All',
  'First Steps',
  'Programming',
  'Data Structures',
  'Core Systems',
  'Development',
  'Artificial Intelligence',
  'Career Preparation',
  'Projects',
  'Consistency',
  'Mastery',
];

const RARITIES: Array<'All' | AchievementRarity> = [
  'All',
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
];

export function AchievementsPage({ user, onToggleFavourite }: AchievementsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AchievementCategory>('All');
  const [selectedRarity, setSelectedRarity] = useState<'All' | AchievementRarity>('All');
  const [showUnlockedOnly, setShowUnlockedOnly] = useState(false);

  const unlockedIds = useMemo(
    () => new Set(ACHIEVEMENTS.filter((a) => a.isUnlocked(user)).map((a) => a.id)),
    [user]
  );
  const unlockedCount = unlockedIds.size;
  const favourites = user.favouriteAchievements ?? [];

  const filteredAchievements = useMemo(
    () =>
      ACHIEVEMENTS.filter((ach) => {
        const isUnlocked = unlockedIds.has(ach.id);
        if (showUnlockedOnly && !isUnlocked) return false;
        if (selectedCategory !== 'All' && ach.category !== selectedCategory) return false;
        if (selectedRarity !== 'All' && ach.rarity !== selectedRarity) return false;
        return true;
      }),
    [unlockedIds, showUnlockedOnly, selectedCategory, selectedRarity]
  );

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <PlayerAvatar user={user} size="lg" />
          <div className="min-w-0">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FBBF24]">
              Trophy Room & Digital Badges
            </span>
            <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC] break-words sm:text-4xl">
              {user.name}’s Milestones
            </h1>
            <p className="mt-1 mb-0 text-xs sm:text-sm text-[#A8B3CF]">
              Earned from real curriculum challenges, verified quests, and project milestones.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#FBBF24]/30 bg-[#10182B] px-3.5 py-2 font-mono text-xs font-semibold text-[#FBBF24]">
            <Award className="h-4 w-4" />
            <span>
              {unlockedCount} / {ACHIEVEMENTS.length} Earned
            </span>
          </div>

          {favourites.length > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/30 bg-[#10182B] px-3 py-2 font-mono text-xs text-[#22D3EE]">
              <Star className="h-3.5 w-3.5 fill-[#22D3EE]" />
              <span>{favourites.length} Pinned</span>
            </div>
          )}
        </div>
      </header>

      <div className="sb-card p-4 sm:p-5">
        <ProgressIndicator
          value={unlockedCount}
          max={ACHIEVEMENTS.length}
          label="Overall Trophy Room Completion"
          tone="gold"
        />
      </div>

      {/* Filter Tabs: Categories & Rarities */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5" role="tablist" aria-label="Achievement category filters">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={selectedCategory === cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[42px] sm:min-h-[34px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#64F4C3] text-[#080D1A] font-semibold'
                  : 'bg-[#10182B] text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1" aria-label="Achievement rarity filters">
            <span className="font-mono text-xs text-[#A8B3CF] mr-1 shrink-0">Rarity:</span>
            {RARITIES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRarity(r)}
                className={`min-h-[40px] sm:min-h-[30px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-mono transition-colors ${
                  selectedRarity === r
                    ? 'border border-[#FBBF24] bg-[#FBBF24]/15 text-[#FBBF24]'
                    : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <label className="flex min-h-[44px] items-center gap-2.5 px-1 text-xs font-mono text-[#A8B3CF] cursor-pointer">
            <input
              type="checkbox"
              checked={showUnlockedOnly}
              onChange={(e) => setShowUnlockedOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#64F4C3]"
            />
            <span>Show Unlocked Only</span>
          </label>
        </div>
      </div>

      {/* Badges Grid */}
      {filteredAchievements.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAchievements.map((achievement) => (
            <AchievementBadge
              key={achievement.id}
              achievement={achievement}
              unlocked={achievement.isUnlocked(user)}
              isFavourite={favourites.includes(achievement.id)}
              onToggleFavourite={onToggleFavourite ? () => onToggleFavourite(achievement.id) : undefined}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Award className="h-5 w-5" />}
          title="No achievements match these filters"
          description="Try clearing your category, rarity, or unlocked filter to view all milestone badges."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedRarity('All');
                setShowUnlockedOnly(false);
              }}
            >
              Reset Filters
            </Button>
          }
        />
      )}
    </div>
  );
}
