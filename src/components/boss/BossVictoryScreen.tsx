import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Award, Compass, Eye, Shirt, Sparkles, Unlock } from 'lucide-react';
import { getEarnedXp, getPlayerRank } from '../../data/loadCurriculum';
import type { AchievementDef, Level, UserProfile } from '../../types/curriculum';
import type { LevelCompletionRewards } from '../../utils/journeyEngine';
import { BossIllustration } from '../artwork/BossIllustration';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';

interface BossVictoryScreenProps {
  level: Level;
  user?: UserProfile;
  levelCompletedNow: boolean;
  quizOk: boolean;
  practiceOk: boolean;
  unlockedAchievements: AchievementDef[];
  newlyUnlockedLevelIds: string[];
  nextLevelTitle?: string;
  rewards?: LevelCompletionRewards;
  onContinueJourney: () => void;
  onReviewSolution: () => void;
  onReturnToMap: () => void;
}

export function BossVictoryScreen({
  level,
  user,
  levelCompletedNow,
  quizOk,
  practiceOk,
  unlockedAchievements,
  newlyUnlockedLevelIds,
  nextLevelTitle,
  rewards,
  onContinueJourney,
  onReviewSolution,
  onReturnToMap,
}: BossVictoryScreenProps) {
  const earnedXp = user ? getEarnedXp(user) : rewards?.newXp ?? level.xp;
  const rank = rewards?.newRank ?? getPlayerRank(earnedXp);
  const rankProgressPct = rank.nextTitle
    ? Math.max(
        4,
        Math.min(
          100,
          Math.round(((earnedXp - rank.minXp) / Math.max(1, rank.nextXp - rank.minXp)) * 100)
        )
      )
    : 100;

  const displayAchievements =
    rewards && rewards.unlockedAchievements.length > 0
      ? rewards.unlockedAchievements
      : unlockedAchievements;
  const displayWardrobe = rewards?.unlockedWardrobeItems ?? [];
  const displayUnlocks =
    rewards && rewards.newlyUnlockedLevelIds.length > 0
      ? rewards.newlyUnlockedLevelIds
      : newlyUnlockedLevelIds;

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="sb-card border-[#64F4C3]/45 bg-gradient-to-br from-[#0D2722] via-[#0E1628] to-[#060A14] p-6 sm:p-8"
    >
      <div className="grid items-center gap-6 md:grid-cols-[190px_1fr]">
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#64F4C3]/25 bg-[#060A14]/75 p-4">
          {user ? (
            <PlayerAvatar
              user={user}
              size="lg"
              variant="half"
              animationState="celebrating"
            />
          ) : (
            <BossIllustration
              levelId={level.id}
              bossName={level.boss.name}
              state="defeated"
              className="h-36 w-36"
            />
          )}
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#64F4C3]">
            {levelCompletedNow ? 'Level Complete' : 'Encounter Cleared'}
          </span>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#64F4C3]">
              <Sparkles className="h-4 w-4" />
              <span>Boss Defeated · {level.id}</span>
            </span>
            <span className="font-mono text-xs font-bold tabular-nums text-[#FBBF24]">
              {levelCompletedNow ? `+${level.xp} XP Verified` : `Pending ${level.xp} XP`}
            </span>
          </div>

          <h2 className="m-0 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
            {level.boss.name} Overcome!
          </h2>

          {/* Rank & XP Progress Bar */}
          <div className="rounded-xl border border-[#FBBF24]/25 bg-[#060A14]/75 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-bold text-[#F8FAFC]">
                Rank {rank.level} · {rank.title}
                {rewards?.rankedUp && (
                  <span className="ml-2 text-[#64F4C3]">RANK UP!</span>
                )}
              </span>
              <span className="tabular-nums text-[#FBBF24]">
                {earnedXp.toLocaleString()} XP
                {rank.nextTitle ? ` / ${rank.nextXp.toLocaleString()} XP` : ' (Max Rank)'}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#152038]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${rankProgressPct}%` }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#64F4C3] via-[#22D3EE] to-[#FBBF24]"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#060A14]/70 p-4 text-sm">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              Skill Demonstrated
            </div>
            <p className="mt-1 mb-0 text-[#F8FAFC]">{level.objective}</p>
            {level.pass && (
              <p className="mt-1.5 mb-0 text-xs text-[#64F4C3]">
                Pass criterion: {level.pass}
              </p>
            )}
          </div>

          {!levelCompletedNow && (
            <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-3.5 text-xs text-[#FDE68A]">
              Boss verification is saved! To unlock the verified{' '}
              <strong>+{level.xp} XP</strong> reward in your ledger, finish:{' '}
              {!quizOk && 'Knowledge Quest Quiz (4/5+) '}
              {!quizOk && !practiceOk && 'and '}
              {!practiceOk && 'Coding Arena (2/3 exercises)'}.
            </div>
          )}

          {/* Achievements, Cosmetics & Newly Unlocked Levels */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#060A14]/70 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-mono font-semibold uppercase text-[#FBBF24]">
                <Award className="h-3.5 w-3.5" />
                <span>Achievements ({displayAchievements.length})</span>
              </div>
              {displayAchievements.length > 0 ? (
                <ul className="mt-2 mb-0 list-none space-y-1 p-0 text-[#F8FAFC]">
                  {displayAchievements.slice(0, 3).map((ach) => (
                    <li key={ach.id}>• {ach.title}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 mb-0 text-[#A8B3CF]">
                  {level.badge
                    ? `Curriculum Badge: ${level.badge}`
                    : 'Progress recorded toward milestone trophies.'}
                </p>
              )}
              <Link
                to="/achievements"
                className="mt-2 inline-block font-mono text-[11px] text-[#22D3EE] hover:underline"
              >
                View Achievements →
              </Link>
            </div>

            <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#060A14]/70 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-mono font-semibold uppercase text-[#C4B5FD]">
                <Shirt className="h-3.5 w-3.5" />
                <span>Cosmetics Unlocked ({displayWardrobe.length})</span>
              </div>
              {displayWardrobe.length > 0 ? (
                <ul className="mt-2 mb-0 list-none space-y-1 p-0 text-[#F8FAFC]">
                  {displayWardrobe.slice(0, 3).map((item) => (
                    <li key={item.id}>• {item.name}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 mb-0 text-[#A8B3CF]">
                  Customise your Explorer gear in Character Studio anytime.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#060A14]/70 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-mono font-semibold uppercase text-[#64F4C3]">
                <Unlock className="h-3.5 w-3.5" />
                <span>Paths Unlocked</span>
              </div>
              {displayUnlocks.length > 0 ? (
                <p className="mt-2 mb-0 text-[#F8FAFC]">
                  Unlocked:{' '}
                  <strong className="font-mono text-[#64F4C3]">
                    {displayUnlocks.join(', ')}
                  </strong>
                </p>
              ) : (
                <p className="mt-2 mb-0 text-[#A8B3CF]">
                  {nextLevelTitle
                    ? `Next recommended: ${nextLevelTitle}`
                    : 'Ready to advance on your career roadmap.'}
                </p>
              )}
            </div>
          </div>

          <ContextualNovaTip context="level_complete" levelId={level.id} />

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {user ? (
              <ContinueAdventureButton labelOverride="Continue Your Journey" />
            ) : (
              <Button variant="primary" onClick={onContinueJourney}>
                <span>{nextLevelTitle ? `Continue: ${nextLevelTitle}` : 'Continue Your Journey'}</span>
              </Button>
            )}
            <Button variant="secondary" onClick={onReviewSolution}>
              <Eye className="h-4 w-4 text-[#22D3EE]" />
              <span>Review Solution</span>
            </Button>
            <Button variant="ghost" onClick={onReturnToMap}>
              <Compass className="h-4 w-4" />
              <span>Return to World Map</span>
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
