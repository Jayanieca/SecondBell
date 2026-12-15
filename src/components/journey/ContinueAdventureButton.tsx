import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Sparkles, Target } from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import type { UserProfile } from '../../types/curriculum';
import { resolveNextAction } from '../../utils/journeyEngine';
import { Button } from '../ui/Button';

interface ContinueAdventureButtonProps {
  user?: UserProfile;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
  showSubtitle?: boolean;
  labelOverride?: string;
  className?: string;
  onBeforeNavigate?: () => void;
}

export function ContinueAdventureButton({
  user: propUser,
  variant = 'primary',
  size = 'md',
  compact = false,
  showSubtitle = false,
  labelOverride,
  className = '',
  onBeforeNavigate,
}: ContinueAdventureButtonProps) {
  const navigate = useNavigate();
  const journey = useLearningJourney();
  const action = propUser ? resolveNextAction(propUser) : journey.nextAction;
  const [navigating, setNavigating] = useState(false);
  const lockRef = useRef(false);

  const handleClick = () => {
    if (lockRef.current) return;
    lockRef.current = true;
    setNavigating(true);
    onBeforeNavigate?.();
    navigate(action.to, {
      state: {
        fromContinueAdventure: true,
        recommendedTab: action.tab,
        stage: action.stage,
      },
    });
    window.setTimeout(() => {
      lockRef.current = false;
      setNavigating(false);
    }, 350);
  };

  const Icon =
    action.reason === 'priority_skill_gap'
      ? Target
      : action.reason === 'active_assessment'
      ? Sparkles
      : Compass;

  return (
    <div className={className}>
      <Button
        variant={variant}
        size={size}
        disabled={navigating}
        onClick={handleClick}
        className="w-full sm:w-auto"
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">
          {labelOverride ?? (compact ? action.shortLabel : action.label)}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </Button>
      {showSubtitle && (
        <p className="mt-1.5 m-0 text-xs text-[#A8B3CF]">{action.subtitle}</p>
      )}
    </div>
  );
}
