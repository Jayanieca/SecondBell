import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Lock } from 'lucide-react';
import type { CareerRoadmapPlan, RoadmapQuestStatus } from '../../utils/roadmapEngine';
import { Button } from '../ui/Button';

interface RoadmapListViewProps {
  plan: CareerRoadmapPlan;
  onOpenQuest: (levelId: string) => void;
}

type ListFilter = 'all' | 'remaining' | 'completed' | 'unlocked' | 'locked';

const STATUS_DISPLAY: Record<
  RoadmapQuestStatus,
  { label: string; colorClass: string; Icon: typeof CheckCircle2 }
> = {
  completed: { label: 'Completed', colorClass: 'text-[#64F4C3]', Icon: CheckCircle2 },
  current: { label: 'Current Quest', colorClass: 'text-[#22D3EE]', Icon: Compass },
  upcoming: { label: 'Ready Next', colorClass: 'text-[#C4B5FD]', Icon: Compass },
  locked: { label: 'Locked', colorClass: 'text-[#FBBF24]', Icon: Lock },
};

export function RoadmapListView({ plan, onOpenQuest }: RoadmapListViewProps) {
  const [filter, setFilter] = useState<ListFilter>('all');

  const filteredNodes = plan.nodes.filter((n) => {
    if (filter === 'remaining') return n.status !== 'completed';
    if (filter === 'completed') return n.status === 'completed';
    if (filter === 'unlocked') return n.status === 'current' || n.status === 'upcoming';
    if (filter === 'locked') return n.status === 'locked';
    return true;
  });

  const filters: { id: ListFilter; label: string }[] = [
    { id: 'all', label: `All (${plan.nodes.length})` },
    { id: 'remaining', label: `Remaining (${plan.remainingNodes.length})` },
    { id: 'unlocked', label: `Unlocked (${plan.nodes.filter((n) => n.status === 'current' || n.status === 'upcoming').length})` },
    { id: 'locked', label: `Locked (${plan.nodes.filter((n) => n.status === 'locked').length})` },
    { id: 'completed', label: `Completed (${plan.completedNodes.length})` },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full overflow-x-auto gap-1.5 rounded-[12px] border border-[#A8B3CF]/20 bg-[#10182B] p-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[40px] sm:min-h-[34px] whitespace-nowrap shrink-0 rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === f.id
                  ? 'bg-[#64F4C3] text-[#080D1A] font-semibold'
                  : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#A8B3CF] tabular-nums">
          Showing {filteredNodes.length} of {plan.nodes.length} required quests
        </span>
      </div>

      <div className="overflow-x-auto rounded-[16px] border border-[#A8B3CF]/20 bg-[#10182B]">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#A8B3CF]/15 text-xs font-semibold text-[#A8B3CF]">
              <th className="px-4 py-3">Level ID</th>
              <th className="px-4 py-3">Skill & Quest</th>
              <th className="px-4 py-3">World</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Prerequisites</th>
              <th className="px-4 py-3 text-right">Available XP</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A8B3CF]/10">
            {filteredNodes.map((node) => {
              const st = STATUS_DISPLAY[node.status];
              const StIcon = st.Icon;
              return (
                <tr key={node.level.id} className="hover:bg-[#17223B]/45">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#FBBF24] tabular-nums">
                    {node.level.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-[#F8FAFC]">{node.level.title}</div>
                    <div className="text-xs text-[#A8B3CF]">{node.skillCovered}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#E2E8F0]">{node.worldName}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${st.colorClass}`}
                    >
                      <StIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{st.label}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#A8B3CF]">
                    {node.level.difficulty}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {node.prerequisites.length === 0 ? (
                      <span className="text-[#64F4C3]">None</span>
                    ) : node.unmetPrerequisites.length > 0 ? (
                      <span className="text-[#FBBF24]">
                        Needs {node.unmetPrerequisites.join(', ')}
                      </span>
                    ) : (
                      <span className="text-[#A8B3CF]">
                        Met ({node.prerequisites.slice(0, 3).join(', ')}
                        {node.prerequisites.length > 3
                          ? ` +${node.prerequisites.length - 3}`
                          : ''}
                        )
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#64F4C3] tabular-nums">
                    {node.status === 'completed' ? 'Earned' : `${node.level.xp} XP`}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Button
                      variant={node.status === 'current' ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => onOpenQuest(node.level.id)}
                      className="whitespace-nowrap shrink-0"
                    >
                      <span>
                        {node.status === 'completed'
                          ? 'Review'
                          : node.progressPct > 0
                          ? 'Continue'
                          : node.status === 'locked'
                          ? 'Preview'
                          : 'Start'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
