import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { levels, levelsById } from '../../data/loadCurriculum';
import type { PracticalSubmission, UserProfile } from '../../types/curriculum';
import { BossBattleArena } from '../boss/BossBattleArena';
import { Button } from '../ui/Button';

interface BossBattlePageProps {
  user: UserProfile;
  onToggleBossCleared: (levelId: string, cleared: boolean) => void;
  onSaveSubmission: (key: string, submission: PracticalSubmission) => void;
  onVisitLesson: (id: string) => void;
}

export function BossBattlePage({
  user,
  onToggleBossCleared,
  onSaveSubmission,
  onVisitLesson,
}: BossBattlePageProps) {
  const { levelId } = useParams();
  const navigate = useNavigate();

  const resolvedId = levelId && levelsById[levelId] ? levelId : user.last || 'P1';
  const level = levelsById[resolvedId];

  useEffect(() => {
    if (level) onVisitLesson(level.id);
  }, [level, onVisitLesson]);

  if (!level) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/arena/${level.id}`)}>
          <ArrowLeft className="h-4 w-4" />
          Back to Coding Arena
        </Button>

        <select
          aria-label="Select boss level"
          value={level.id}
          onChange={(e) => navigate(`/boss/${e.target.value}`)}
          className="min-h-[44px] w-full min-w-0 max-w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#10182B] px-3 py-2 font-mono text-xs text-[#F8FAFC] sm:min-h-[38px] sm:w-auto"
        >
          {levels.map((l) => (
            <option key={l.id} value={l.id}>
              {l.id} · Boss: {l.boss.name}
            </option>
          ))}
        </select>
      </div>

      <BossBattleArena
        level={level}
        user={user}
        onToggleBossCleared={onToggleBossCleared}
        onSaveSubmission={onSaveSubmission}
      />
    </div>
  );
}
