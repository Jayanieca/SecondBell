import { CheckCircle2, Lock } from 'lucide-react';
import type { AchievementDef } from '../../types/curriculum';

interface AchievementBadgeProps {
  achievement: AchievementDef;
  unlocked: boolean;
}

function CustomBadgeEmblem({
  id,
  unlocked,
}: {
  id: string;
  unlocked: boolean;
}) {
  const stroke = unlocked ? '#FBBF24' : '#64748B';
  const accent = unlocked ? '#64F4C3' : '#475569';
  const bg = unlocked ? '#17223B' : '#0F172A';

  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-hidden="true">
      <polygon
        points="24,3 42,13 42,35 24,45 6,35 6,13"
        fill={bg}
        stroke={stroke}
        strokeWidth="2.2"
      />
      {id === 'second-bell-legend' || id === 'citadel-champion' ? (
        <g stroke={stroke} strokeWidth="2" fill="none">
          <path d="M14 29L18 16L24 22L30 16L34 29Z" fill={unlocked ? '#FBBF24' : 'none'} fillOpacity="0.3" />
          <line x1="14" y1="33" x2="34" y2="33" stroke={accent} />
        </g>
      ) : id === 'array-master' || id === 'logic-architect' ? (
        <g stroke={accent} strokeWidth="2" fill="none">
          <rect x="13" y="18" width="6" height="12" rx="1" />
          <rect x="21" y="15" width="6" height="15" rx="1" />
          <rect x="29" y="20" width="6" height="10" rx="1" />
        </g>
      ) : id === 'neural-navigator' ? (
        <g stroke={accent} strokeWidth="1.8" fill="none">
          <circle cx="16" cy="24" r="3" fill={stroke} />
          <circle cx="32" cy="17" r="3" fill={accent} />
          <circle cx="32" cy="31" r="3" fill={accent} />
          <line x1="19" y1="23" x2="29" y2="18" />
          <line x1="19" y1="25" x2="29" y2="30" />
        </g>
      ) : (
        <g stroke={accent} strokeWidth="2" fill="none">
          <path d="M24 14C19 14 17 18 17 24V29H31V24C31 18 29 14 24 14Z" />
          <circle cx="24" cy="32" r="2" fill={stroke} />
        </g>
      )}
    </svg>
  );
}

export function AchievementBadge({ achievement, unlocked }: AchievementBadgeProps) {
  return (
    <div
      className={`sb-card flex flex-col justify-between p-5 transition-colors ${
        unlocked
          ? 'border-[#FBBF24]/40 bg-gradient-to-b from-[#17223B] to-[#10182B]'
          : 'opacity-75'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <CustomBadgeEmblem id={achievement.id} unlocked={unlocked} />
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A8B3CF]">
            {!unlocked && <Lock className="h-3.5 w-3.5" />}
            <span>{achievement.category}</span>
          </div>
        </div>

        <h3 className="mt-4 text-base font-bold text-[#F8FAFC]">{achievement.title}</h3>
        <p className="mt-1.5 mb-0 text-xs text-[#A8B3CF]">{achievement.description}</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#A8B3CF]/10 pt-3 font-mono text-xs">
        <span className={unlocked ? 'text-[#FBBF24]' : 'text-[#A8B3CF]'}>
          {achievement.xpBonusLabel}
        </span>
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            unlocked ? 'text-[#64F4C3]' : 'text-[#A8B3CF]'
          }`}
        >
          {unlocked ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Unlocked
            </>
          ) : (
            'Locked'
          )}
        </span>
      </div>
    </div>
  );
}
