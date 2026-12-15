import { ArrowRight, CheckCircle2, Clock, Compass, Flag, Layers, Target } from 'lucide-react';
import type { CareerRoadmapPlan } from '../../utils/roadmapEngine';
import { Button } from '../ui/Button';

interface RoadmapSummaryPanelProps {
  plan: CareerRoadmapPlan;
  onOpenQuest: (levelId: string) => void;
}

export function RoadmapSummaryPanel({ plan, onOpenQuest }: RoadmapSummaryPanelProps) {
  const { summary, currentRecommendedQuest, nextMilestone } = plan;

  return (
    <section
      aria-label="Roadmap summary"
      className="rounded-[18px] border border-[#A8B3CF]/20 bg-[#10182B] p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Progress Overview & Metrics */}
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-[#A8B3CF]">
                Rule-Based Curriculum Plan · Target Career
              </span>
              <h2 className="mt-0.5 text-2xl font-bold text-[#F8FAFC]">
                {plan.roleDisplayName}
              </h2>
            </div>

            <div className="text-right">
              <span className="block text-xs text-[#A8B3CF]">
                Verified roadmap completion
              </span>
              <span className="font-mono text-2xl font-bold text-[#64F4C3] tabular-nums">
                {summary.completionPct}%
              </span>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#17223B]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#64F4C3] to-[#22D3EE] transition-all"
              style={{ width: `${summary.completionPct}%` }}
            />
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[12px] border border-[#A8B3CF]/15 bg-[#17223B]/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-[#A8B3CF]">
                <Layers className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Required levels</span>
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#F8FAFC] tabular-nums">
                {summary.completedCount} / {summary.requiredCount} completed
              </div>
              <div className="text-xs text-[#A8B3CF] tabular-nums">
                {summary.verifiedXpInRoute.toLocaleString()} /{' '}
                {summary.totalRouteXp.toLocaleString()} route XP
              </div>
            </div>

            <div className="rounded-[12px] border border-[#A8B3CF]/15 bg-[#17223B]/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-[#A8B3CF]">
                <Target className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>Remaining skill gaps</span>
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#F8FAFC] tabular-nums">
                {summary.remainingGapCount} gap{summary.remainingGapCount === 1 ? '' : 's'}
              </div>
              <div className="text-xs text-[#A8B3CF] tabular-nums">
                {summary.coveragePct}% role skill coverage
              </div>
            </div>

            <div className="rounded-[12px] border border-[#A8B3CF]/15 bg-[#17223B]/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-[#A8B3CF]">
                <Clock className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>Estimated remaining time</span>
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#F8FAFC] tabular-nums">
                ~{summary.estimatedRemainingHours} hrs
              </div>
              <div className="text-xs text-[#A8B3CF] tabular-nums">
                ~{plan.schedule.weeksNeeded} wk(s) at {plan.schedule.weeklyHours}h/wk (est.)
              </div>
            </div>

            <div className="rounded-[12px] border border-[#A8B3CF]/15 bg-[#17223B]/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-[#A8B3CF]">
                <Flag className="h-3.5 w-3.5 text-[#64F4C3]" />
                <span>Next milestone</span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#F8FAFC]">
                {nextMilestone ? nextMilestone.title : 'All Milestones Verified'}
              </div>
              <div className="text-xs text-[#A8B3CF] tabular-nums">
                {nextMilestone ? nextMilestone.progressText : 'Ready for destination review'}
              </div>
            </div>
          </div>
        </div>

        {/* Current Recommended Quest Callout */}
        <div className="w-full shrink-0 rounded-[14px] border border-[#22D3EE]/35 bg-[#17223B]/75 p-4 lg:w-80">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE]">
            {currentRecommendedQuest ? (
              <Compass className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#64F4C3]" />
            )}
            <span>
              {currentRecommendedQuest
                ? 'Current Recommended Quest'
                : 'All Route Quests Verified'}
            </span>
          </div>

          {currentRecommendedQuest ? (
            <div className="mt-2 space-y-2.5">
              <div>
                <div className="font-mono text-xs font-bold text-[#FBBF24]">
                  {currentRecommendedQuest.level.id} · {currentRecommendedQuest.skillCovered}
                </div>
                <div className="text-base font-bold text-[#F8FAFC]">
                  {currentRecommendedQuest.level.title}
                </div>
                <p className="mt-1 mb-0 line-clamp-2 text-xs text-[#A8B3CF]">
                  {currentRecommendedQuest.whyRecommended}
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => onOpenQuest(currentRecommendedQuest.level.id)}
              >
                <span>
                  {currentRecommendedQuest.progressPct > 0
                    ? 'Continue Recommended Quest'
                    : 'Start Recommended Quest'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <p className="mt-2 mb-0 text-xs text-[#A8B3CF]">
              Every required level in your {plan.roleDisplayName} path is verified. Review
              your Career Destination summary below.
            </p>
          )}
        </div>
      </div>

      <p className="mt-3 mb-0 text-xs text-[#A8B3CF]">
        Progress percentage counts only verified required levels on your selected career route.
        Optional unrelated worlds never reduce your score.
      </p>
    </section>
  );
}
