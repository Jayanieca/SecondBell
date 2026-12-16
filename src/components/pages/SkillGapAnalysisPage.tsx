import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Target } from 'lucide-react';
import { getRoleBlueprint } from '../../data/diagnosticBank';
import type { UserProfile } from '../../types/curriculum';
import { AssessmentResultsDashboard } from '../assessment/AssessmentResultsDashboard';
import { PracticalCheckpointModal } from '../assessment/PracticalCheckpointModal';
import { Button } from '../ui/Button';

interface SkillGapAnalysisPageProps {
  user: UserProfile;
  onPassPractical: (levelId: string, exerciseIdx: number) => void;
  onPassBoss: (levelId: string, cleared: boolean) => void;
  onRecordQuizScore: (levelId: string, score: number, total?: number) => void;
}

export function SkillGapAnalysisPage({
  user,
  onPassPractical,
  onPassBoss,
  onRecordQuizScore,
}: SkillGapAnalysisPageProps) {
  const navigate = useNavigate();
  const [checkpointLevelId, setCheckpointLevelId] = useState<string | null>(null);
  const blueprint = getRoleBlueprint(user.role);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8 min-w-0">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
        <div className="min-w-0">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            Skill Gap Analysis · {blueprint.displayName}
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-[#F8FAFC] break-words sm:text-4xl">
            Competency Radar & Priority Gaps
          </h1>
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button variant="violet" size="sm" className="flex-1 sm:flex-initial" onClick={() => navigate('/assessment')}>
            <Target className="h-4 w-4" />
            <span>Open Skill Assessment</span>
          </Button>
          <Button variant="primary" size="sm" className="flex-1 sm:flex-initial" onClick={() => navigate('/roadmap')}>
            <span>Learning Roadmap</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <AssessmentResultsDashboard
        user={user}
        targetRole={user.role}
        onRetakeAssessment={() => navigate('/assessment')}
        onAttemptCheckpoint={(lvlId) => setCheckpointLevelId(lvlId)}
      />

      <PracticalCheckpointModal
        open={Boolean(checkpointLevelId)}
        levelId={checkpointLevelId}
        user={user}
        onClose={() => setCheckpointLevelId(null)}
        onPassPractical={onPassPractical}
        onPassBoss={onPassBoss}
        onRecordQuiz={onRecordQuizScore}
      />
    </div>
  );
}
