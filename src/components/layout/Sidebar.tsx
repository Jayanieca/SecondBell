import { NavLink } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  FolderGit2,
  Info,
  LayoutDashboard,
  Map,
  Radar,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  UserCog,
} from 'lucide-react';
import type { UserProfile } from '../../types/curriculum';
import { XpBar } from '../rpg/XpBar';

interface SidebarProps {
  user: UserProfile;
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}

export function Sidebar({
  user,
  onNavigate,
  collapsed = false,
  onToggleCollapsed,
}: SidebarProps) {
  const lastId = user.last || 'P1';

  const groups = [
    {
      heading: 'Questing',
      items: [
        { to: '/dashboard', label: 'Player Dashboard', icon: LayoutDashboard },
        { to: '/worlds', label: 'World Map', icon: Map },
        { to: `/quest/${lastId}`, label: `Learning Quest (${lastId})`, icon: BookOpen },
        { to: `/arena/${lastId}`, label: 'Coding Arena', icon: Code2 },
        { to: `/boss/${lastId}`, label: 'Boss Battle', icon: Swords },
      ],
    },
    {
      heading: 'Guidance & Gaps',
      items: [
        { to: '/assessment', label: 'Skill Assessment', icon: Target },
        { to: '/gaps', label: 'Skill Gap Analysis', icon: Radar },
        { to: '/roadmap', label: 'Career Roadmap', icon: Route },
        { to: '/mentor', label: 'AI Mentor', icon: Bot },
      ],
    },
    {
      heading: 'Career & Record',
      items: [
        { to: '/projects', label: 'Project Arena', icon: FolderGit2 },
        { to: '/passport', label: 'Skill Passport', icon: ShieldCheck },
        { to: '/achievements', label: 'Achievements', icon: Award },
      ],
    },
    {
      heading: 'Explorer',
      items: [
        { to: '/character', label: 'Character Studio', icon: Sparkles },
        { to: '/settings', label: 'Profile & Settings', icon: Settings },
        { to: '/about', label: 'About Second Bell', icon: Info },
        { to: '/', label: 'Landing Page', icon: Compass },
      ],
    },
  ];

  return (
    <aside className="flex h-full flex-col gap-4 select-none" aria-label="Platform sidebar">
      {/* Top User Card or Mini-Badge */}
      {!collapsed ? (
        <div className="sb-card p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs text-[#A8B3CF]">
            <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-[#22D3EE]">
              <UserCog className="h-3.5 w-3.5" />
              Active Role
            </span>
            {onToggleCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapsed}
                title="Collapse sidebar into icons"
                className="hidden rounded p-1 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC] lg:inline-flex"
                aria-label="Collapse sidebar"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="mb-3 truncate text-sm font-semibold text-[#F8FAFC]">
            {user.role}
          </div>
          <XpBar user={user} compact />
        </div>
      ) : (
        <div className="sb-card flex flex-col items-center p-2.5">
          <span className="font-mono text-[10px] text-[#64F4C3] font-bold">XP</span>
          {onToggleCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapsed}
              title="Expand sidebar"
              className="mt-2 rounded p-1 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Navigation Group Items */}
      <nav className="space-y-4">
        {groups.map((group) => (
          <div key={group.heading}>
            {!collapsed ? (
              <div className="mb-2 px-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#A8B3CF]/75">
                {group.heading}
              </div>
            ) : (
              <div className="my-2 border-t border-[#A8B3CF]/15" />
            )}
            <ul className="m-0 list-none space-y-1 p-0">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center rounded-[11px] transition-colors ${
                          collapsed
                            ? 'justify-center p-2.5 text-center'
                            : 'gap-2.5 px-3 py-2 text-sm font-medium'
                        } ${
                          isActive
                            ? 'border border-[#64F4C3]/30 bg-[#17223B] text-[#64F4C3]'
                            : 'border border-transparent text-[#A8B3CF] hover:bg-[#10182B] hover:text-[#F8FAFC]'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
