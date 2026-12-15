import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Lock,
  Pencil,
  Swords,
} from 'lucide-react';
import type { RoadmapQuestNode } from '../../utils/roadmapEngine';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { Button } from '../ui/Button';

interface RoadmapQuestCardProps {
  node: RoadmapQuestNode;
  onOpenQuest: (levelId: string) => void;
  onOpenArena: (levelId: string) => void;
  onOpenBoss: (levelId: string) => void;
  onUpdateHours?: (levelId: string, hours: number) => void;
  compact?: boolean;
}

const STATUS_META = {
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    textClass: 'text-[#64F4C3]',
    borderClass: 'border-[#64F4C3]/35',
  },
  current: {
    label: 'Current Position',
    icon: Compass,
    textClass: 'text-[#22D3EE]',
    borderClass: 'border-[#22D3EE]/50',
  },
  upcoming: {
    label: 'Ready Next',
    icon: Compass,
    textClass: 'text-[#C4B5FD]',
    borderClass: 'border-[#A8B3CF]/20',
  },
  locked: {
    label: 'Prerequisites Needed',
    icon: Lock,
    textClass: 'text-[#FBBF24]',
    borderClass: 'border-[#FBBF24]/30',
  },
} as const;

export function RoadmapQuestCard({
  node,
  onOpenQuest,
  onOpenArena,
  onOpenBoss,
  onUpdateHours,
  compact = false,
}: RoadmapQuestCardProps) {
  const [editingHours, setEditingHours] = useState(false);
  const [hourDraft, setHourDraft] = useState(String(node.estimatedTotalHours));

  const statusMeta = STATUS_META[node.status];
  const StatusIcon = statusMeta.icon;

  const commitHours = () => {
    const parsed = Number(hourDraft);
    if (onUpdateHours && Number.isFinite(parsed) && parsed >= 0.5 && parsed <= 40) {
      onUpdateHours(node.level.id, parsed);
    } else {
      setHourDraft(String(node.estimatedTotalHours));
    }
    setEditingHours(false);
  };

  return (
    <article
      className={`rounded-[16px] border bg-[#10182B]/90 p-5 transition-colors ${statusMeta.borderClass}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* World Illustration Thumbnail */}
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-[12px] border border-[#A8B3CF]/15 bg-[#080D1A] lg:h-32 lg:w-44">
          <WorldLandscape worldIndex={node.worldIndex} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D1A]/90 via-transparent to-transparent"
          />
          <div className="absolute right-2.5 bottom-2 left-2.5 flex items-center justify-between text-xs font-medium text-[#F8FAFC]">
            <span className="truncate">{node.worldName}</span>
            <span className="font-mono font-semibold text-[#FBBF24] tabular-nums">
              {node.level.id}
            </span>
          </div>
        </div>

        {/* Main Details */}
        <div className="min-w-0 flex-1 space-y-3">
          {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A8B3CF]">
            <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
              Step {String(node.order).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className={`inline-flex items-center gap-1 font-semibold ${statusMeta.textClass}`}>
              <StatusIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{statusMeta.label}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Skill: {node.skillCovered}</span>
            <span aria-hidden="true">·</span>
            <span>{node.level.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#64F4C3] tabular-nums">
              {node.level.xp} XP
            </span>
            {node.gapCategory !== 'Completed' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#FBBF24]">Gap: {node.gapCategory}</span>
              </>
            )}
          </div>

          {/* Quest Title */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#F8FAFC] sm:text-xl">
                {node.level.title}
                {node.isCapstone ? ' — Final Capstone' : ''}
              </h3>
              <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
                <strong className="font-medium text-[#F8FAFC]">Why this matters:</strong>{' '}
                {node.whyItMatters}
              </p>
            </div>
          </div>

          {/* Data-Backed Recommendation Reason */}
          <p className="m-0 rounded-[10px] border border-[#A8B3CF]/15 bg-[#17223B]/65 px-3.5 py-2.5 text-sm leading-relaxed text-[#E2E8F0]">
            <strong className="font-semibold text-[#64F4C3]">Why recommended: </strong>
            {node.whyRecommended}
          </p>

          {!compact && (
            <div className="grid gap-3 border-t border-[#A8B3CF]/15 pt-3 text-xs sm:grid-cols-3">
              {/* Current Progress */}
              <div>
                <span className="block font-medium text-[#A8B3CF]">Current progress</span>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#17223B]">
                    <div
                      className="h-full rounded-full bg-[#64F4C3]"
                      style={{ width: `${node.progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
                    {node.progressPct}%
                  </span>
                </div>
                <span className="mt-1 block text-[#A8B3CF] tabular-nums">
                  Quiz {node.quizBestScore ?? 0}/5 · Practice {node.practiceCount}/2 ·{' '}
                  {node.bossCleared ? 'Boss defeated' : 'Boss pending'}
                </span>
              </div>

              {/* Estimated Study Time (Editable) */}
              <div>
                <span className="block font-medium text-[#A8B3CF]">
                  Estimated study time {node.hasCustomHours ? '(edited)' : '(estimate)'}
                </span>
                {editingHours && onUpdateHours ? (
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0.5}
                      max={40}
                      step={0.5}
                      aria-label={`Estimated hours for ${node.level.id}`}
                      value={hourDraft}
                      onChange={(e) => setHourDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitHours();
                        if (e.key === 'Escape') {
                          setHourDraft(String(node.estimatedTotalHours));
                          setEditingHours(false);
                        }
                      }}
                      className="w-16 rounded border border-[#22D3EE]/40 bg-[#17223B] px-2 py-1 font-mono text-xs text-[#F8FAFC] tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={commitHours}
                      className="rounded border border-[#64F4C3]/40 bg-[#64F4C3]/15 px-2 py-1 text-xs font-semibold text-[#64F4C3]"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="mt-1 flex items-center gap-2 text-[#F8FAFC]">
                    <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                    <span className="font-mono font-semibold tabular-nums">
                      {node.status === 'completed'
                        ? '0 hrs left'
                        : `~${node.estimatedRemainingHours} hrs left`}
                    </span>
                    <span className="text-[#A8B3CF] tabular-nums">
                      ({node.estimatedTotalHours}h total)
                    </span>
                    {onUpdateHours && node.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          setHourDraft(String(node.estimatedTotalHours));
                          setEditingHours(true);
                        }}
                        className="inline-flex items-center gap-1 text-[#22D3EE] hover:underline"
                        title="Adjust estimated study hours"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Prerequisites */}
              <div>
                <span className="block font-medium text-[#A8B3CF]">Prerequisites</span>
                <div className="mt-1 text-[#F8FAFC]">
                  {node.prerequisites.length === 0 ? (
                    <span className="text-[#64F4C3]">None (Starting quest)</span>
                  ) : node.unmetPrerequisites.length > 0 ? (
                    <span className="text-[#FBBF24]">
                      Needs {node.unmetPrerequisites.join(', ')} first
                    </span>
                  ) : (
                    <span className="text-[#64F4C3]">
                      All met ({node.prerequisites.slice(0, 4).join(', ')}
                      {node.prerequisites.length > 4
                        ? ` +${node.prerequisites.length - 4}`
                        : ''}
                      )
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              variant={
                node.status === 'current'
                  ? 'primary'
                  : node.status === 'locked'
                  ? 'gold'
                  : 'secondary'
              }
              size="sm"
              onClick={() => onOpenQuest(node.level.id)}
              className="whitespace-nowrap shrink-0"
            >
              <span>
                {node.status === 'completed'
                  ? 'Review Quest'
                  : node.status === 'locked'
                  ? 'Preview Lesson'
                  : node.progressPct > 0
                  ? 'Continue Quest'
                  : 'Start Quest'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>

            {node.status !== 'locked' && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenArena(node.level.id)}
                  className="whitespace-nowrap shrink-0 border border-[#A8B3CF]/20"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>Coding Arena</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenBoss(node.level.id)}
                  className="whitespace-nowrap shrink-0 border border-[#A8B3CF]/20"
                >
                  <Swords className="h-3.5 w-3.5 text-[#C084FC]" />
                  <span>Boss Battle</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
