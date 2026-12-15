import { Award } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { AchievementBadge } from '../rpg/AchievementBadge';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { ProgressIndicator } from '../ui/ProgressIndicator';

export function AchievementsPage({ user }: { user: UserProfile }) {
  const unlockedCount = ACHIEVEMENTS.filter((a) => a.isUnlocked(user)).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <PlayerAvatar user={user} size="lg" />
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
              Achievements & Badges
            </span>
            <h1 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              {user.name}’s Milestones
            </h1>
            <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
              Earned automatically from real curriculum actions and local milestones.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#FBBF24]/30 bg-[#10182B] px-3.5 py-2 font-mono text-xs font-semibold text-[#FBBF24]">
          <Award className="h-4 w-4" />
          <span>
            {unlockedCount} / {ACHIEVEMENTS.length} Unlocked
          </span>
        </div>
      </div>

      <div className="sb-card p-5">
        <ProgressIndicator
          value={unlockedCount}
          max={ACHIEVEMENTS.length}
          label="Badge completion"
          tone="gold"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((achievement) => (
          <AchievementBadge
            key={achievement.id}
            achievement={achievement}
            unlocked={achievement.isUnlocked(user)}
          />
        ))}
      </div>
    </div>
  );
}
