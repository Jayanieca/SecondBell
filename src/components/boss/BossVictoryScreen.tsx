import { motion } from 'motion/react';
import { ArrowRight, Award, Compass, Eye, Sparkles, Unlock } from 'lucide-react';
import type { AchievementDef, Level } from '../../types/curriculum';
import { BossIllustration } from '../artwork/BossIllustration';
import { Button } from '../ui/Button';

interface BossVictoryScreenProps {
  level: Level;
  levelCompletedNow: boolean;
  quizOk: boolean;
  practiceOk: boolean;
  unlockedAchievements: AchievementDef[];
  newlyUnlockedLevelIds: string[];
  nextLevelTitle?: string;
  onContinueJourney: () => void;
  onReviewSolution: () => void;
  onReturnToMap: () => void;
}

export function BossVictoryScreen({
  level,
  levelCompletedNow,
  quizOk,
  practiceOk,
  unlockedAchievements,
  newlyUnlockedLevelIds,
  nextLevelTitle,
  onContinueJourney,
  onReviewSolution,
  onReturnToMap,
}: BossVictoryScreenProps) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="sb-card border-[#64F4C3]/45 bg-gradient-to-br from-[#0D2722] via-[#0E1628] to-[#060A14] p-6 sm:p-8"
    >
      <div className="grid items-center gap-6 md:grid-cols-[190px_1fr]">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#64F4C3]/25 bg-[#060A14]/75 p-4">
          <BossIllustration
            levelId={level.id}
            bossName={level.boss.name}
            state="defeated"
            className="h-36 w-36"
          />
          <span className="mt-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#64F4C3]">
            Encounter Cleared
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

          <h2 className="text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
            {level.boss.name} Overcome!
          </h2>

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

          {/* Newly Unlocked Levels & Achievements */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#060A14]/70 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-mono font-semibold uppercase text-[#FBBF24]">
                <Award className="h-3.5 w-3.5" />
                <span>Achievements Earned ({unlockedAchievements.length})</span>
              </div>
              {unlockedAchievements.length > 0 ? (
                <ul className="mt-2 mb-0 list-none space-y-1 p-0 text-[#F8FAFC]">
                  {unlockedAchievements.slice(0, 3).map((ach) => (
                    <li key={ach.id}>• {ach.title}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 mb-0 text-[#A8B3CF]">
                  {level.badge
                    ? `Curriculum Badge: ${level.badge}`
                    : 'Level recorded toward upcoming rank milestones.'}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#060A14]/70 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-mono font-semibold uppercase text-[#64F4C3]">
                <Unlock className="h-3.5 w-3.5" />
                <span>Progression Unlocked</span>
              </div>
              {newlyUnlockedLevelIds.length > 0 ? (
                <p className="mt-2 mb-0 text-[#F8FAFC]">
                  Unlocked next quests:{' '}
                  <strong className="font-mono text-[#64F4C3]">
                    {newlyUnlockedLevelIds.join(', ')}
                  </strong>
                </p>
              ) : (
                <p className="mt-2 mb-0 text-[#A8B3CF]">
                  {nextLevelTitle
                    ? `Next eligible quest: ${nextLevelTitle}`
                    : 'Ready to advance on your career roadmap.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button variant="primary" onClick={onContinueJourney}>
              <span>{nextLevelTitle ? `Continue: ${nextLevelTitle}` : 'Continue Journey'}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" onClick={onReviewSolution}>
              <Eye className="h-4 w-4 text-[#22D3EE]" />
              <span>Review Solution</span>
            </Button>
            <Button variant="ghost" onClick={onReturnToMap}>
              <Compass className="h-4 w-4" />
              <span>Return to Map</span>
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
