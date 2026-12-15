import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle2, Sparkles, Trophy, Flame, X } from 'lucide-react';
import type { UserProfile } from '../../types/curriculum';
import { getEarnedXp, isLevelCompleted, levels } from '../../data/loadCurriculum';
import { PlayerAvatar } from '../rpg/PlayerAvatar';

interface NotificationDrawerProps {
  user: UserProfile;
}

export function NotificationDrawer({ user }: NotificationDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const completedCount = levels.filter((l) => isLevelCompleted(l.id, user)).length;
  const earnedXp = getEarnedXp(user);

  const notifications = [
    {
      id: 'welcome',
      title: 'Welcome to Second Bell!',
      desc: `Your active career path is ${user.role}. Start exploring worlds and leveling up.`,
      time: 'Initial',
      icon: Sparkles,
      color: 'text-[#64F4C3]',
    },
    ...(user.created
      ? [
          {
            id: 'character',
            title: 'Character Forged',
            desc: `Explorer profile "${user.name}" is fully synchronized.`,
            time: 'Active',
            icon: Trophy,
            color: 'text-[#22D3EE]',
          },
        ]
      : []),
    ...(completedCount > 0
      ? [
          {
            id: 'progress',
            title: `${completedCount} Level(s) Verified`,
            desc: `You have accumulated ${earnedXp} verified XP across your learning quests.`,
            time: 'Recent',
            icon: CheckCircle2,
            color: 'text-[#64F4C3]',
          },
        ]
      : []),
    {
      id: 'streak',
      title: 'Active Study Streak',
      desc: 'Consistency unlocks mastery. Complete your daily missions to maintain momentum.',
      time: 'Daily',
      icon: Flame,
      color: 'text-[#FBBF24]',
    },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle notifications"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#A8B3CF]/25 bg-[#10182B]/80 text-[#F8FAFC] transition-colors hover:border-[#22D3EE]"
      >
        <Bell className="h-5 w-5 text-[#A8B3CF]" />
        <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#64F4C3]" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-[#22D3EE]/30 bg-[#0D1528] p-4 shadow-2xl shadow-[#22D3EE]/15 z-50">
          <div className="flex items-center justify-between border-b border-[#A8B3CF]/15 pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#22D3EE]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">Notifications</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[#A8B3CF] hover:text-[#F8FAFC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 max-h-80 overflow-y-auto space-y-2.5">
            {notifications.map((n) => {
              const Icon = n.icon;
              return (
                <div key={n.id} className="flex gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#141E33] p-3">
                  {n.id === 'character' ? (
                    <PlayerAvatar
                      user={user}
                      size="sm"
                      variant="portrait"
                      animationState="achievementReceived"
                    />
                  ) : (
                    <div className={`mt-0.5 shrink-0 ${n.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#F8FAFC]">{n.title}</span>
                      <span className="font-mono text-[10px] text-[#A8B3CF]">{n.time}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#A8B3CF] line-clamp-2">{n.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 border-t border-[#A8B3CF]/15 pt-2 text-center">
            <span className="text-[11px] text-[#A8B3CF]">Real-time academic sync enabled</span>
          </div>
        </div>
      )}
    </div>
  );
}
