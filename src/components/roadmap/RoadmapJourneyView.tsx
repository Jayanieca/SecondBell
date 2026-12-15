import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  Lock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { UserProfile } from '../../types/curriculum';
import type { CareerRoadmapPlan, RoadmapMilestone } from '../../utils/roadmapEngine';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { RoadmapQuestCard } from './RoadmapQuestCard';

interface RoadmapJourneyViewProps {
  user: UserProfile;
  plan: CareerRoadmapPlan;
  showOptionalAdvanced: boolean;
  onOpenQuest: (levelId: string) => void;
  onOpenArena: (levelId: string) => void;
  onOpenBoss: (levelId: string) => void;
  onOpenProjects: () => void;
  onUpdateHours: (levelId: string, hours: number) => void;
}

export function RoadmapJourneyView({
  user,
  plan,
  showOptionalAdvanced,
  onOpenQuest,
  onOpenArena,
  onOpenBoss,
  onOpenProjects,
  onUpdateHours,
}: RoadmapJourneyViewProps) {
  const [showCompletedHistory, setShowCompletedHistory] = useState(
    plan.completedNodes.length <= 4
  );

  // Map milestones cleanly to the quest order they follow
  const milestonesByAfterOrder = new Map<number, RoadmapMilestone[]>();
  for (const m of plan.milestones) {
    const existing = milestonesByAfterOrder.get(m.afterOrder) ?? [];
    existing.push(m);
    milestonesByAfterOrder.set(m.afterOrder, existing);
  }

  return (
    <div className="space-y-8">
      {/* Completed Trail (Preserved work — collapsed nicely if long so focus stays ahead) */}
      {plan.completedNodes.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#64F4C3]">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                Completed Milestones ({plan.completedNodes.length} verified quest
                {plan.completedNodes.length === 1 ? '' : 's'} — preserved & not repeated)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowCompletedHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A8B3CF] hover:text-[#F8FAFC]"
            >
              <span>{showCompletedHistory ? 'Collapse completed' : 'Expand completed'}</span>
              {showCompletedHistory ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>

          {!showCompletedHistory ? (
            <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-[#64F4C3]/25 bg-[#10182B]/70 px-4 py-3 text-xs text-[#A8B3CF]">
              {plan.completedNodes.map((n, idx) => (
                <button
                  key={n.level.id}
                  type="button"
                  onClick={() => onOpenQuest(n.level.id)}
                  className="inline-flex items-center gap-1.5 text-[#64F4C3] hover:underline"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span className="font-mono font-semibold">{n.level.id}</span>
                  <span className="text-[#F8FAFC]">{n.level.title}</span>
                  {idx < plan.completedNodes.length - 1 && (
                    <span className="ml-1 text-[#A8B3CF]" aria-hidden="true">
                      →
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="relative space-y-4 pl-6 sm:pl-9">
              <div
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-2.5 w-0.5 bg-[#64F4C3]/40 sm:left-3.5"
              />
              {plan.completedNodes.map((node) => (
                <div key={node.level.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-6 -left-6 flex h-5 w-5 items-center justify-center rounded-full border border-[#64F4C3] bg-[#080D1A] text-[#64F4C3] sm:-left-9"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  <RoadmapQuestCard
                    node={node}
                    compact
                    onOpenQuest={onOpenQuest}
                    onOpenArena={onOpenArena}
                    onOpenBoss={onOpenBoss}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Active & Upcoming Adventure Path */}
      {plan.remainingNodes.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#F8FAFC]">
              Personalised Quest Trail ({plan.remainingNodes.length} remaining)
            </h2>
            <span className="text-xs text-[#A8B3CF] tabular-nums">
              Click “Edit” on any quest to adjust estimated hours
            </span>
          </div>

          <div className="relative space-y-6 pl-6 sm:pl-10">
            {/* Vertical glowing trail connector */}
            <div
              aria-hidden="true"
              className="absolute top-4 bottom-4 left-2.5 w-0.5 bg-gradient-to-b from-[#22D3EE] via-[#8B5CF6]/50 to-[#FBBF24]/50 sm:left-4"
            />

            {plan.remainingNodes.map((node) => {
              const isCurrent = node.status === 'current';
              const isLocked = node.status === 'locked';
              const attachedMilestones = milestonesByAfterOrder.get(node.order) ?? [];

              return (
                <div key={node.level.id} className="space-y-4">
                  <div className="relative">
                    {/* Trail Node Marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-6 -left-6 flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[11px] font-bold tabular-nums sm:-left-10 ${
                        isCurrent
                          ? 'border-[#22D3EE] bg-[#22D3EE] text-[#080D1A]'
                          : isLocked
                          ? 'border-[#FBBF24]/50 bg-[#10182B] text-[#FBBF24]'
                          : 'border-[#8B5CF6]/60 bg-[#10182B] text-[#C4B5FD]'
                      }`}
                    >
                      {isLocked ? <Lock className="h-3 w-3" /> : node.order}
                    </span>

                    {/* Current Player Position Marker */}
                    {isCurrent && (
                      <div className="mb-3 flex flex-wrap items-center gap-3 rounded-[14px] border border-[#22D3EE]/40 bg-[#17223B]/80 px-4 py-2.5">
                        <PlayerAvatar user={user} size="sm" />
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold text-[#22D3EE]">
                            Current Player Position · {user.name}
                          </span>
                          <span className="text-xs text-[#A8B3CF]">
                            All prerequisites satisfied. This is your highest-priority next step.
                          </span>
                        </div>
                      </div>
                    )}

                    <RoadmapQuestCard
                      node={node}
                      onOpenQuest={onOpenQuest}
                      onOpenArena={onOpenArena}
                      onOpenBoss={onOpenBoss}
                      onUpdateHours={onUpdateHours}
                    />
                  </div>

                  {/* Career Milestones Positioned Naturally Along Trail */}
                  {attachedMilestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="relative flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#A8B3CF]/20 bg-[#0B1222] px-4 py-3 text-xs"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-3.5 -left-6 flex h-5 w-5 items-center justify-center rounded-full border sm:-left-10 ${
                          ms.achieved
                            ? 'border-[#64F4C3] bg-[#64F4C3]/20 text-[#64F4C3]'
                            : 'border-[#FBBF24]/45 bg-[#10182B] text-[#FBBF24]'
                        }`}
                      >
                        <Flag className="h-3 w-3" />
                      </span>
                      <div>
                        <span className="font-semibold text-[#F8FAFC]">
                          Milestone: {ms.title}
                        </span>
                        <span className="ml-2 text-[#A8B3CF]">{ms.description}</span>
                      </div>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          ms.achieved ? 'text-[#64F4C3]' : 'text-[#FBBF24]'
                        }`}
                      >
                        {ms.progressText}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Final Career Destination Preview */}
      <section className="rounded-[18px] border border-[#FBBF24]/35 bg-[#10182B] p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FBBF24]">
              <Trophy className="h-4 w-4" />
              <span>Final Career Destination · {plan.roleDisplayName}</span>
            </div>
            <h3 className="text-xl font-bold text-[#F8FAFC]">{plan.capstoneProject}</h3>
            <p className="m-0 max-w-2xl text-sm text-[#A8B3CF]">
              {plan.capstoneEvidence}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button variant="gold" size="sm" onClick={onOpenProjects}>
              <span>Open Capstone & Acceptance Checks</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Optional Advanced Recommendations (Separated cleanly from required roadmap) */}
      {showOptionalAdvanced && plan.optionalAdvancedNodes.length > 0 && (
        <section className="space-y-3 border-t border-[#A8B3CF]/15 pt-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#C4B5FD]">
              <Sparkles className="h-4 w-4" />
              <span>Optional Advanced Extensions for {plan.roleDisplayName}</span>
            </div>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              Recommended separately once your core route is underway. Optional levels do
              not block Capstone verification or reduce your required completion percentage.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {plan.optionalAdvancedNodes.map((opt) => (
              <div
                key={opt.level.id}
                className="flex flex-col justify-between gap-3 rounded-[14px] border border-[#A8B3CF]/15 bg-[#10182B]/70 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8B3CF]">
                    <span className="font-mono font-bold text-[#C4B5FD]">
                      {opt.level.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{opt.worldName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">~{opt.estimatedHours}h est.</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#64F4C3] tabular-nums">
                      {opt.level.xp} XP
                    </span>
                  </div>
                  <h4 className="mt-1 text-base font-bold text-[#F8FAFC]">
                    {opt.level.title}
                  </h4>
                  <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">{opt.whyRecommended}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/10 pt-2.5 text-xs">
                  <span
                    className={
                      opt.completed
                        ? 'font-semibold text-[#64F4C3]'
                        : opt.unmetPrerequisites.length > 0
                        ? 'text-[#FBBF24]'
                        : 'text-[#64F4C3]'
                    }
                  >
                    {opt.completed
                      ? 'Completed'
                      : opt.unmetPrerequisites.length > 0
                      ? `Unlocks after: ${opt.unmetPrerequisites.join(', ')}`
                      : 'Prerequisites met'}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onOpenQuest(opt.level.id)}
                  >
                    {opt.completed ? 'Review' : opt.unmetPrerequisites.length > 0 ? 'Preview' : 'Explore'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
