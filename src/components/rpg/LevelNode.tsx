import {
  CheckCircle2,
  Code2,
  Compass,
  Flag,
  Lock,
  ShieldAlert,
  Swords,
} from 'lucide-react';
import {
  getMissingPrerequisites,
  getRoute,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
} from '../../data/loadCurriculum';
import { getQuestNodeArchetype } from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';

interface LevelNodeProps {
  levelId: string;
  user: UserProfile;
  onOpenQuest: (id: string) => void;
  onOpenArena?: (id: string) => void;
  onOpenBoss?: (id: string) => void;
  stepNumber?: number;
}

const ARCHETYPE_BADGES = {
  completed: { label: 'Completed', icon: CheckCircle2, color: 'text-[#64F4C3]' },
  boss_ready: { label: 'Boss Challenge', icon: Swords, color: 'text-[#C084FC]' },
  practice_quest: { label: 'Practice Quest', icon: Code2, color: 'text-[#22D3EE]' },
  checkpoint: { label: 'Checkpoint', icon: Flag, color: 'text-[#FBBF24]' },
  learning_quest: { label: 'Learning Quest', icon: Compass, color: 'text-[#A8B3CF]' },
} as const;

export function LevelNode({
  levelId,
  user,
  onOpenQuest,
  onOpenArena,
  onOpenBoss,
  stepNumber,
}: LevelNodeProps) {
  const level = levelsById[levelId];
  if (!level) return null;

  const missing = getMissingPrerequisites(levelId, user);
  const completed = isLevelCompleted(levelId, user);
  const quizPassed = hasPassedQuiz(levelId, user);
  const bestScore = user.scores[levelId];
  const onRoute = getRoute(user.role).sequence.includes(levelId);
  const archetype = getQuestNodeArchetype(levelId, user);
  const archMeta = ARCHETYPE_BADGES[archetype];
  const ArchIcon = archMeta.icon;

  let statusLabel = 'Available';
  let statusClass = 'border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#22D3EE]';
  let StatusIcon = Compass;

  if (completed) {
    statusLabel = levelId === 'P1' && user.demo ? 'Demo Cleared' : 'Completed';
    statusClass = 'border-[#64F4C3]/40 bg-[#64F4C3]/15 text-[#64F4C3]';
    StatusIcon = CheckCircle2;
  } else if (missing.length > 0) {
    statusLabel = `Preview · Needs ${missing.join(', ')}`;
    statusClass = 'border-[#FBBF24]/35 bg-[#FBBF24]/10 text-[#FBBF24]';
    StatusIcon = Lock;
  } else if (quizPassed) {
    statusLabel = `Quiz ${bestScore}/5 · Ready for Arena`;
    statusClass = 'border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#C4B5FD]';
    StatusIcon = ShieldAlert;
  }

  return (
    <div className="sb-card flex flex-col justify-between gap-4 p-4 transition-colors hover:border-[#22D3EE]/40 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {stepNumber != null && (
            <span className="font-mono text-[#A8B3CF]">
              #{String(stepNumber).padStart(2, '0')}
            </span>
          )}
          <span className="font-mono font-bold text-[#FBBF24]">{level.id}</span>
          <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
          <span className={`inline-flex items-center gap-1 font-medium ${archMeta.color}`}>
            <ArchIcon className="h-3.5 w-3.5" />
            <span>{archMeta.label}</span>
          </span>
          <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
          <span className="font-mono text-[#A8B3CF]">{level.difficulty}</span>
          <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
          <span className="font-mono text-[#64F4C3] tabular-nums">{level.xp} XP</span>
          {onRoute && (
            <>
              <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#C4B5FD]">Career Route</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenQuest(level.id)}
          className="mt-1.5 block text-left text-base font-bold text-[#F8FAFC] hover:text-[#64F4C3]"
        >
          {level.title}
        </button>
        <p className="mt-1 mb-0 line-clamp-2 text-xs text-[#A8B3CF]">
          {level.objective} · Boss: <span className="text-[#F8FAFC]">{level.boss.name}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <span
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-mono text-[11px] font-semibold ${statusClass}`}
        >
          <StatusIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{statusLabel}</span>
        </span>

        <button
          type="button"
          onClick={() => onOpenQuest(level.id)}
          className="rounded-[10px] border border-[#64F4C3]/35 bg-[#64F4C3]/10 px-3 py-1.5 text-xs font-semibold text-[#64F4C3] hover:bg-[#64F4C3] hover:text-[#080D1A]"
        >
          Quest
        </button>

        {onOpenArena && (
          <button
            type="button"
            onClick={() => onOpenArena(level.id)}
            title="Open Coding Arena"
            className="inline-flex items-center gap-1 rounded-[10px] border border-[#A8B3CF]/20 bg-[#17223B] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] hover:border-[#22D3EE]"
          >
            <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>Arena</span>
          </button>
        )}

        {onOpenBoss && (
          <button
            type="button"
            onClick={() => onOpenBoss(level.id)}
            title={`Boss Battle: ${level.boss.name}`}
            className="inline-flex items-center gap-1 rounded-[10px] border border-[#A8B3CF]/20 bg-[#17223B] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] hover:border-[#8B5CF6]"
          >
            <Swords className="h-3.5 w-3.5 text-[#8B5CF6]" />
            <span>Boss</span>
          </button>
        )}
      </div>
    </div>
  );
}
