import { Award, CheckCircle2, Download, ExternalLink, Sparkles } from 'lucide-react';
import type { UserProfile } from '../../types/curriculum';
import {
  buildLearningSummaryText,
  type CareerRoadmapPlan,
} from '../../utils/roadmapEngine';
import { Button } from '../ui/Button';

interface RoadmapDestinationCardProps {
  user: UserProfile;
  plan: CareerRoadmapPlan;
  onOpenPassport: () => void;
  onOpenQuest: (levelId: string) => void;
  onOpenProjects: () => void;
}

export function RoadmapDestinationCard({
  user,
  plan,
  onOpenPassport,
  onOpenQuest,
  onOpenProjects,
}: RoadmapDestinationCardProps) {
  if (!plan.summary.pathCompleted) return null;

  const handleDownloadSummary = () => {
    const content = buildLearningSummaryText(user, plan);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `second-bell-${plan.role.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-summary.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-[20px] border border-[#64F4C3]/50 bg-[#10182B] p-6 space-y-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64F4C3]">
            <Award className="h-4 w-4" />
            <span>Final Career Destination Reached</span>
          </div>
          <h2 className="text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
            Career Learning Path Completed
          </h2>
          <p className="m-0 max-w-2xl text-sm text-[#A8B3CF]">
            All {plan.summary.requiredCount} required quests for{' '}
            <strong className="text-[#F8FAFC]">{plan.roleDisplayName}</strong> are verified
            complete ({plan.summary.verifiedXpInRoute.toLocaleString()} route XP).
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Button variant="primary" size="sm" onClick={handleDownloadSummary}>
            <Download className="h-4 w-4" />
            <span>Download Learning Summary</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={onOpenPassport}>
            <span>Skill Passport</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[14px] border border-[#A8B3CF]/15 bg-[#17223B]/60 p-4 text-xs space-y-2">
          <div className="font-semibold text-[#64F4C3]">Skills Demonstrated</div>
          {plan.summary.demonstratedSkills.length > 0 ? (
            <ul className="m-0 list-none space-y-1 p-0 text-[#E2E8F0]">
              {plan.summary.demonstratedSkills.map((s) => (
                <li key={s} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#64F4C3]" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-[#A8B3CF]">
              All {plan.summary.requiredCount} required levels verified across quizzes,
              practicals, and boss battles.
            </p>
          )}
        </div>

        <div className="rounded-[14px] border border-[#A8B3CF]/15 bg-[#17223B]/60 p-4 text-xs space-y-2">
          <div className="font-semibold text-[#22D3EE]">Projects & Verified Challenges</div>
          <p className="m-0 text-[#F8FAFC] font-medium">{plan.capstoneProject}</p>
          <p className="m-0 text-[#A8B3CF] tabular-nums">
            {plan.summary.verifiedPracticalsInRoute} verified practical challenges ·{' '}
            {plan.summary.verifiedBossesInRoute} boss challenges cleared · Capstone draft{' '}
            {plan.summary.capstoneDraftSaved ? 'saved' : 'ready to save'}
          </p>
          <button
            type="button"
            onClick={onOpenProjects}
            className="font-semibold text-[#22D3EE] hover:underline"
          >
            Review Capstone Evidence
          </button>
        </div>

        <div className="rounded-[14px] border border-[#A8B3CF]/15 bg-[#17223B]/60 p-4 text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[#C4B5FD]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Remaining Optional Recommendations</span>
          </div>
          {plan.optionalAdvancedNodes.filter((o) => !o.completed).length > 0 ? (
            <div className="space-y-1.5">
              {plan.optionalAdvancedNodes
                .filter((o) => !o.completed)
                .slice(0, 3)
                .map((opt) => (
                  <div
                    key={opt.level.id}
                    className="flex items-center justify-between gap-2 text-[#E2E8F0]"
                  >
                    <span>
                      {opt.level.id}: {opt.level.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenQuest(opt.level.id)}
                      className="shrink-0 font-semibold text-[#C4B5FD] hover:underline"
                    >
                      Explore
                    </button>
                  </div>
                ))}
            </div>
          ) : (
            <p className="m-0 text-[#64F4C3]">
              All optional advanced extensions for this career path are also complete.
            </p>
          )}
        </div>
      </div>

      <p className="m-0 border-t border-[#A8B3CF]/15 pt-3 text-xs text-[#A8B3CF]">
        Educational Progress Notice: Completing this learning path documents verified
        progress inside SECOND BELL and does not guarantee internship placement or
        employment offers.
      </p>
    </section>
  );
}
