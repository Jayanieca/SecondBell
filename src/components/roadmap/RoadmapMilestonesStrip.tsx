import { CheckCircle2, Circle } from 'lucide-react';
import type { RoadmapMilestone } from '../../utils/roadmapEngine';

interface RoadmapMilestonesStripProps {
  milestones: RoadmapMilestone[];
}

export function RoadmapMilestonesStrip({ milestones }: RoadmapMilestonesStripProps) {
  const achievedCount = milestones.filter((m) => m.achieved).length;

  return (
    <section className="rounded-[18px] border border-[#A8B3CF]/20 bg-[#10182B] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#F8FAFC]">
          Career Milestones
        </h2>
        <span className="font-mono text-xs font-semibold text-[#64F4C3] tabular-nums">
          {achievedCount} / {milestones.length} verified
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`rounded-[12px] border p-3.5 text-xs ${
              m.achieved
                ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10'
                : 'border-[#A8B3CF]/15 bg-[#17223B]/50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                {m.achieved ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#64F4C3]" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-[#A8B3CF]" />
                )}
                <span>{m.title}</span>
              </div>
            </div>
            <p className="mt-1.5 mb-0 text-[11px] leading-relaxed text-[#A8B3CF]">
              {m.description}
            </p>
            <div
              className={`mt-2 font-mono text-[11px] font-semibold tabular-nums ${
                m.achieved ? 'text-[#64F4C3]' : 'text-[#FBBF24]'
              }`}
            >
              {m.progressText}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
