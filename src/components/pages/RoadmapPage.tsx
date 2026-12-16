import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  FolderGit2,
  List,
  Map as MapIcon,
  Radar,
  Target,
} from 'lucide-react';
import type {
  RoadmapConfig,
  StudentBackground,
  UserProfile,
} from '../../types/curriculum';
import { generateCareerRoadmap } from '../../utils/roadmapEngine';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { RoadmapAiCoachPanel } from '../roadmap/RoadmapAiCoachPanel';
import { RoadmapDestinationCard } from '../roadmap/RoadmapDestinationCard';
import { RoadmapInputsPanel } from '../roadmap/RoadmapInputsPanel';
import { RoadmapJourneyView } from '../roadmap/RoadmapJourneyView';
import { RoadmapListView } from '../roadmap/RoadmapListView';
import { RoadmapMilestonesStrip } from '../roadmap/RoadmapMilestonesStrip';
import { RoadmapSummaryPanel } from '../roadmap/RoadmapSummaryPanel';
import { RoadmapWeeklyPlanView } from '../roadmap/RoadmapWeeklyPlanView';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';

type RoadmapViewMode = 'journey' | 'list' | 'weekly';

interface RoadmapPageProps {
  user: UserProfile;
  onChangeRole: (role: string) => void;
  onUpdateRoadmapConfig: (patch: Partial<RoadmapConfig>) => void;
  onUpdateLevelHours: (levelId: string, hours: number) => void;
  onResetLevelHours: () => void;
  onSaveBackground: (bg: StudentBackground) => void;
}

export function RoadmapPage({
  user,
  onChangeRole,
  onUpdateRoadmapConfig,
  onUpdateLevelHours,
  onResetLevelHours,
  onSaveBackground,
}: RoadmapPageProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [viewMode, setViewMode] = useState<RoadmapViewMode>('journey');

  const plan = useMemo(() => generateCareerRoadmap(user), [user]);

  const handleOpenQuest = (levelId: string) => navigate(`/quest/${levelId}`);
  const handleOpenArena = (levelId: string) => navigate(`/arena/${levelId}`);
  const handleOpenBoss = (levelId: string) => navigate(`/boss/${levelId}`);

  const handleRoleSwitch = (nextRole: string) => {
    onChangeRole(nextRole);
    showToast(
      'Career path updated',
      `Recalculated roadmap for ${nextRole} while preserving all verified levels and XP.`,
      'info'
    );
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="m-0 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            Personalised Career Roadmap · {plan.roleDisplayName}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold text-[#F8FAFC] text-balance sm:text-4xl">
            Your Journey to Internship Readiness
          </h1>
          <p className="mt-2 mb-0 text-sm leading-relaxed text-[#A8B3CF]">
            Turn your career goal into a personalised sequence of achievable learning
            quests.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <ContinueAdventureButton user={user} size="sm" compact />
          <Button variant="violet" size="sm" onClick={() => navigate('/assessment')}>
            <Target className="h-4 w-4" />
            <span>Skill Assessment</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/gaps')}>
            <Radar className="h-4 w-4 text-[#22D3EE]" />
            <span>Gap Analysis</span>
          </Button>
          <Button variant="gold" size="sm" onClick={() => navigate('/projects')}>
            <FolderGit2 className="h-4 w-4" />
            <span>Capstone Project</span>
          </Button>
        </div>
      </header>

      {/* Final Career Destination (Shown when all required route quests are verified) */}
      <RoadmapDestinationCard
        user={user}
        plan={plan}
        onOpenPassport={() => navigate('/passport')}
        onOpenQuest={handleOpenQuest}
        onOpenProjects={() => navigate('/projects')}
      />

      {/* Roadmap Summary Panel */}
      <RoadmapSummaryPanel plan={plan} onOpenQuest={handleOpenQuest} />

      {/* Roadmap Inputs & Personalised Scheduling */}
      <RoadmapInputsPanel
        user={user}
        plan={plan}
        onChangeRole={handleRoleSwitch}
        onUpdateConfig={onUpdateRoadmapConfig}
        onSaveBackground={onSaveBackground}
        onResetHourOverrides={() => {
          onResetLevelHours();
          showToast('Estimates reset', 'Restored default study hour estimates.', 'info');
        }}
      />

      {/* Career Milestones */}
      <RoadmapMilestonesStrip milestones={plan.milestones} />

      {/* View Mode Switcher: Journey View | List View | Weekly Plan View */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8B3CF]/15 pb-3">
        <div
          role="tablist"
          aria-label="Roadmap view modes"
          className="inline-flex max-w-full overflow-x-auto gap-1.5 rounded-[12px] border border-[#A8B3CF]/20 bg-[#0B1222] p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={viewMode === 'journey'}
            onClick={() => setViewMode('journey')}
            className={`inline-flex min-h-[42px] sm:min-h-[36px] items-center gap-2 whitespace-nowrap shrink-0 rounded-[8px] px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === 'journey'
                ? 'bg-[#64F4C3] text-[#080D1A]'
                : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Journey View</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex min-h-[42px] sm:min-h-[36px] items-center gap-2 whitespace-nowrap shrink-0 rounded-[8px] px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === 'list'
                ? 'bg-[#64F4C3] text-[#080D1A]'
                : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>List View</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={viewMode === 'weekly'}
            onClick={() => setViewMode('weekly')}
            className={`inline-flex min-h-[42px] sm:min-h-[36px] items-center gap-2 whitespace-nowrap shrink-0 rounded-[8px] px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === 'weekly'
                ? 'bg-[#64F4C3] text-[#080D1A]'
                : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Weekly Plan View</span>
          </button>
        </div>

        <span className="text-xs text-[#A8B3CF] tabular-nums">
          {plan.summary.completedCount}/{plan.summary.requiredCount} required quests verified ·{' '}
          {plan.hasCycle ? 'Dependency check warning' : 'Zero circular dependencies'}
        </span>
      </div>

      {/* Selected View Content */}
      {viewMode === 'journey' && (
        <RoadmapJourneyView
          user={user}
          plan={plan}
          showOptionalAdvanced={user.roadmapConfig.showOptionalAdvanced}
          onOpenQuest={handleOpenQuest}
          onOpenArena={handleOpenArena}
          onOpenBoss={handleOpenBoss}
          onOpenProjects={() => navigate('/projects')}
          onUpdateHours={(lvlId, hrs) => {
            onUpdateLevelHours(lvlId, hrs);
            showToast('Estimate updated', `${lvlId} set to ~${hrs} hrs.`, 'success');
          }}
        />
      )}

      {viewMode === 'list' && (
        <RoadmapListView plan={plan} onOpenQuest={handleOpenQuest} />
      )}

      {viewMode === 'weekly' && (
        <RoadmapWeeklyPlanView plan={plan} onOpenQuest={handleOpenQuest} />
      )}

      {/* Optional Gemini AI Study Coach (Additive only — deterministic engine leads) */}
      <RoadmapAiCoachPanel user={user} plan={plan} onOpenArena={handleOpenArena} />
    </div>
  );
}
