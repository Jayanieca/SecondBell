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
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
            Skill Gap Analysis · {blueprint.displayName}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="violet" size="sm" onClick={() => navigate('/assessment')}>
            <Target className="h-4 w-4" />
            <span>Open Skill Assessment</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/roadmap')}>
            <span>Learning Roadmap</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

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
