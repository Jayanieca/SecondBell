import type { Level, PracticalSubmission, UserProfile } from '../../types/curriculum';
import { BossBattleArena } from '../boss/BossBattleArena';

interface BossBattleTabProps {
  level: Level;
  user: UserProfile;
  onToggleBossCleared: (levelId: string, cleared: boolean) => void;
  onSaveSubmission: (key: string, submission: PracticalSubmission) => void;
}

export function BossBattleTab({
  level,
  user,
  onToggleBossCleared,
  onSaveSubmission,
}: BossBattleTabProps) {
  return (
    <BossBattleArena
      level={level}
      user={user}
      onToggleBossCleared={onToggleBossCleared}
      onSaveSubmission={onSaveSubmission}
    />
  );
}
