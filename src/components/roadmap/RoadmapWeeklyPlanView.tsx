import { AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, Clock } from 'lucide-react';
import type { CareerRoadmapPlan } from '../../utils/roadmapEngine';
import { Button } from '../ui/Button';

interface RoadmapWeeklyPlanViewProps {
  plan: CareerRoadmapPlan;
  onOpenQuest: (levelId: string) => void;
}

export function RoadmapWeeklyPlanView({
  plan,
  onOpenQuest,
}: RoadmapWeeklyPlanViewProps) {
  const { schedule } = plan;

  return (
    <section className="space-y-5">
      {/* Timeline Realism Banner */}
      <div
        className={`rounded-[16px] border p-4 text-sm ${
          schedule.isRealistic
            ? 'border-[#64F4C3]/35 bg-[#10182B]'
            : 'border-[#FBBF24]/45 bg-[#FBBF24]/10'
        }`}
      >
        <div className="flex items-start gap-3">
          {schedule.isRealistic ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#64F4C3]" />
          ) : (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBF24]" />
          )}
          <div className="space-y-1">
            <div className="font-semibold text-[#F8FAFC]">
              {schedule.isRealistic
                ? `Schedule pacing fits your ${schedule.targetWeeks}-week target`
                : 'Selected timeline is tight — prerequisites preserved'}
            </div>
            <p className="m-0 text-xs leading-relaxed text-[#E2E8F0]">
              {schedule.realismExplanation} {schedule.suggestedPracticalSchedule}
            </p>
            <p className="m-0 text-xs text-[#A8B3CF]">
              All study durations are editable estimates based on curriculum scope and do not
              guarantee completion by a specific calendar date.
            </p>
          </div>
        </div>
      </div>

      {schedule.weeks.length === 0 ? (
        <div className="rounded-[16px] border border-[#64F4C3]/35 bg-[#10182B] p-6 text-center">
          <p className="m-0 text-base font-semibold text-[#64F4C3]">
            All required quests in this career path are verified complete.
          </p>
          <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
            Review optional advanced extensions or export your verified learning summary.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {schedule.weeks.map((week) => {
            const exceedsTarget = week.weekNumber > schedule.targetWeeks;
            const loadPct = Math.min(
              100,
              Math.round((week.allocatedHours / Math.max(1, week.capacityHours)) * 100)
            );
            return (
              <article
                key={week.weekNumber}
                className={`flex flex-col justify-between rounded-[16px] border bg-[#10182B] p-4 ${
                  exceedsTarget ? 'border-[#FBBF24]/40' : 'border-[#A8B3CF]/20'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-[#A8B3CF]/15 pb-2.5">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#22D3EE]" />
                      <span className="font-bold text-[#F8FAFC]">{week.label}</span>
                      {exceedsTarget && (
                        <span className="text-xs font-medium text-[#FBBF24]">
                          (Beyond target window)
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#64F4C3] tabular-nums">
                      ~{week.allocatedHours}h / {week.capacityHours}h
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#17223B]">
                    <div
                      className={`h-full rounded-full ${
                        exceedsTarget ? 'bg-[#FBBF24]' : 'bg-[#64F4C3]'
                      }`}
                      style={{ width: `${loadPct}%` }}
                    />
                  </div>

                  <div className="space-y-2.5">
                    {week.quests.map((q) => (
                      <div
                        key={q.level.id}
                        className="rounded-[12px] border border-[#A8B3CF]/15 bg-[#17223B]/65 p-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-[#FBBF24]">
                            {q.level.id} · {q.skillCovered}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[#A8B3CF] tabular-nums">
                            <Clock className="h-3 w-3" />~{q.estimatedRemainingHours}h
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[#F8FAFC]">
                          {q.level.title}
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#A8B3CF]">
                          <span>{q.worldName}</span>
                          <Button
                            variant={q.status === 'current' ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => onOpenQuest(q.level.id)}
                          >
                            <span>{q.progressPct > 0 ? 'Continue' : 'Start'}</span>
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
