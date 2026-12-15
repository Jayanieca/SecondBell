import { CHARACTER_ARCHETYPES } from '../../hooks/useUserProfile';
import type { UserProfile } from '../../types/curriculum';
import { CharacterPortrait } from '../artwork/CharacterPortrait';

interface PlayerAvatarProps {
  user: UserProfile;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 rounded-[10px]',
  md: 'h-12 w-12 rounded-[12px]',
  lg: 'h-20 w-20 rounded-[16px]',
  xl: 'h-56 w-56 rounded-[20px]',
};

export function PlayerAvatar({
  user,
  size = 'md',
  showBadge = false,
}: PlayerAvatarProps) {
  const archetype = CHARACTER_ARCHETYPES[user.type]?.shortName ?? 'Explorer';

  return (
    <div className="relative inline-flex shrink-0 flex-col items-center">
      <div
        className={`overflow-hidden border border-[#8B5CF6]/40 bg-[radial-gradient(ellipse_at_center,#2D3263,#10182B_75%)] shadow-inner ${SIZE_CLASSES[size]}`}
      >
        <CharacterPortrait
          profile={user}
          className="h-full w-full"
          label={`${user.name} (${archetype})`}
        />
      </div>
      {showBadge && (
        <span className="mt-2 rounded-lg border border-[#22D3EE]/30 bg-[#17223B] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
          {archetype}
        </span>
      )}
    </div>
  );
}
