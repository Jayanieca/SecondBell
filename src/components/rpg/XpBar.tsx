import { Sparkles } from 'lucide-react';
import {
  getEarnedXp,
  getPlayerRank,
  getTotalAvailableXp,
} from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';

interface XpBarProps {
  user: UserProfile;
  compact?: boolean;
}

export function XpBar({ user, compact = false }: XpBarProps) {
  const earnedXp = getEarnedXp(user);
  const totalXp = getTotalAvailableXp();
  const rank = getPlayerRank(earnedXp);
  const overallPct = Math.min(100, Math.round((earnedXp / totalXp) * 100));

  return (
    <div
      className={
        compact
          ? 'rounded-[12px] border border-[#A8B3CF]/15 bg-[#17223B]/70 p-3'
          : 'sb-surface p-4'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-[#8B5CF6]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
            Rank {rank.level} · {rank.title}
          </span>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#FBBF24]">
          {earnedXp.toLocaleString()} / {totalXp.toLocaleString()} XP
        </span>
      </div>

      <div
        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#080D1A]"
        role="progressbar"
        aria-valuenow={rank.progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress toward next rank"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#22D3EE] to-[#64F4C3] transition-all duration-500"
          style={{ width: `${Math.max(earnedXp > 0 ? 4 : 0, rank.progressPct)}%` }}
        />
      </div>

      {!compact && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A8B3CF]">
          <span>
            {rank.nextTitle
              ? `Next rank: ${rank.nextTitle} at ${rank.nextXp.toLocaleString()} XP`
              : 'Maximum rank achieved'}
          </span>
          <span className="font-mono text-[#64F4C3] tabular-nums">
            {overallPct}% of 7,300 XP
          </span>
        </div>
      )}
    </div>
  );
}
