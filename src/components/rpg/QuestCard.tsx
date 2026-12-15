import { ArrowRight, BookOpen, Code2, Swords } from 'lucide-react';
import type { Level } from '../../types/curriculum';
import { Button } from '../ui/Button';

interface QuestCardProps {
  level: Level;
  quizScore?: number;
  practiceDoneCount?: number;
  bossCleared?: boolean;
  onOpenQuest: () => void;
  onOpenArena: () => void;
  onOpenBoss: () => void;
}

export function QuestCard({
  level,
  quizScore,
  practiceDoneCount = 0,
  bossCleared = false,
  onOpenQuest,
  onOpenArena,
  onOpenBoss,
}: QuestCardProps) {
  return (
    <div className="sb-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
          {level.id} · {level.world}
        </span>
        <span className="rounded-lg bg-[#17223B] px-2.5 py-1 font-mono text-xs font-semibold text-[#FBBF24]">
          {level.xp} XP
        </span>
      </div>

      <h3 className="mt-2.5 text-xl font-bold text-[#F8FAFC]">{level.title}</h3>
      <p className="mt-1.5 text-sm text-[#A8B3CF]">{level.objective}</p>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#A8B3CF]/10 bg-[#080D1A]/70 p-3 text-center font-mono text-xs">
        <div>
          <div className="text-[#A8B3CF]">Quiz</div>
          <div className="mt-0.5 font-bold text-[#64F4C3]">
            {quizScore != null ? `${quizScore}/5` : '0/5'}
          </div>
        </div>
        <div>
          <div className="text-[#A8B3CF]">Arena</div>
          <div className="mt-0.5 font-bold text-[#22D3EE]">{practiceDoneCount}/3</div>
        </div>
        <div>
          <div className="text-[#A8B3CF]">Boss</div>
          <div className="mt-0.5 font-bold text-[#FBBF24]">
            {bossCleared ? 'Reviewed' : 'Pending'}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" size="sm" onClick={onOpenQuest}>
          <BookOpen className="h-3.5 w-3.5" />
          Quest Lesson
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
        <Button variant="secondary" size="sm" onClick={onOpenArena}>
          <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
          Coding Arena
        </Button>
        <Button variant="secondary" size="sm" onClick={onOpenBoss}>
          <Swords className="h-3.5 w-3.5 text-[#8B5CF6]" />
          Boss Battle
        </Button>
      </div>
    </div>
  );
}
