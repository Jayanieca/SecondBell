import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, BookOpen, Bot, UserCog } from 'lucide-react';
import type { UserProfile } from '../../types/curriculum';

interface MobileBottomNavProps {
  user: UserProfile;
}

export function MobileBottomNav({ user }: MobileBottomNavProps) {
  const lastId = user.last || 'P1';

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/worlds', label: 'Worlds', icon: Map, end: false },
    { to: `/quest/${lastId}`, label: 'Quests', icon: BookOpen, end: false },
    { to: '/mentor', label: 'NOVA', icon: Bot, end: true },
    { to: '/settings', label: 'Profile', icon: UserCog, end: true },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#A8B3CF]/15 bg-[#080D1A]/90 backdrop-blur-xl lg:hidden" aria-label="Mobile bottom navigation">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#64F4C3] bg-[#17223B]' : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
