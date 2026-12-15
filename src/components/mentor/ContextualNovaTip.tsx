import { Link } from 'react-router-dom';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import { getContextualNovaTip } from '../../utils/journeyEngine';
import { NovaAvatar } from '../artwork/NovaAvatar';

interface ContextualNovaTipProps {
  context:
    | 'learn'
    | 'quiz'
    | 'quiz_fail'
    | 'practice_fail'
    | 'world_map'
    | 'projects'
    | 'level_complete'
    | 'assessment';
  levelId?: string;
  weakTopics?: string[];
  failureCount?: number;
  errorSummary?: string;
  worldName?: string;
  className?: string;
  onActionClick?: () => void;
  actionLabelOverride?: string;
}

export function ContextualNovaTip({
  context,
  levelId,
  weakTopics,
  failureCount,
  errorSummary,
  worldName,
  className = '',
  onActionClick,
  actionLabelOverride,
}: ContextualNovaTipProps) {
  const { user, dismissNovaTip } = useLearningJourney();
  const tip = getContextualNovaTip(context, user, {
    levelId,
    weakTopics,
    failureCount,
    errorSummary,
    worldName,
  });

  if (!tip) return null;

  return (
    <aside
      aria-label="NOVA contextual tip"
      className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#22D3EE]/30 bg-[#0A1324]/92 px-3.5 py-3 text-sm shadow-[0_8px_24px_-16px_rgba(34,211,238,0.45)] ${className}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <NovaAvatar size="sm" className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              <Sparkles className="h-3 w-3 shrink-0" />
              {tip.badge}
            </span>
          </div>
          <p className="mt-0.5 m-0 font-semibold text-[#F8FAFC]">{tip.title}</p>
          <p className="mt-0.5 m-0 text-xs leading-relaxed text-[#A8B3CF]">
            {tip.message}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onActionClick && actionLabelOverride ? (
          <button
            type="button"
            onClick={onActionClick}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#64F4C3]/45 bg-[#64F4C3]/10 px-2.5 py-1.5 text-xs font-semibold text-[#64F4C3] transition-colors hover:bg-[#64F4C3]/20"
          >
            <span>{actionLabelOverride}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        ) : (
          tip.actionLabel &&
          tip.actionTo && (
            <Link
              to={tip.actionTo}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#64F4C3]/45 bg-[#64F4C3]/10 px-2.5 py-1.5 text-xs font-semibold text-[#64F4C3] transition-colors hover:bg-[#64F4C3]/20"
            >
              <span>{tip.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )
        )}

        <button
          type="button"
          onClick={() => dismissNovaTip(tip.id)}
          aria-label="Dismiss NOVA tip"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#A8B3CF]/20 text-[#A8B3CF] transition-colors hover:border-[#22D3EE] hover:text-[#F8FAFC]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
