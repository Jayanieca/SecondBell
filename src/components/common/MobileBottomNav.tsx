import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Bot,
  Compass,
  FolderGit2,
  HelpCircle,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  Radar,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  User,
  X,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import { getEarnedXp, getPlayerRank } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { PlayerAvatar } from '../rpg/PlayerAvatar';

interface MobileBottomNavProps {
  user: UserProfile;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onLogout?: () => void;
}

export function MobileBottomNav({ user, onOpenAuth, onLogout }: MobileBottomNavProps) {
  const location = useLocation();
  const { nextAction } = useLearningJourney();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActiveAssessment =
    location.pathname === '/assessment' && Boolean(user.diagnosticDraft);

  if (
    location.pathname === '/' ||
    location.pathname.startsWith('/character') ||
    location.pathname.startsWith('/quest/') ||
    location.pathname.startsWith('/arena') ||
    location.pathname.startsWith('/boss') ||
    isActiveAssessment
  ) {
    return null;
  }

  const isAuthenticated = Boolean(user.uid);
  const learnDestination = user.created ? nextAction.to : '/character';
  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/worlds', label: 'Worlds', icon: Map, end: false },
    { to: learnDestination, label: 'Learn', icon: BookOpen, end: false },
    { to: '/roadmap', label: 'Roadmap', icon: Route, end: true },
  ];

  const moreLinks = [
    { to: '/mentor', label: 'NOVA AI Mentor', icon: Bot },
    { to: '/assessment', label: 'Skill Assessment', icon: Target },
    { to: '/gaps', label: 'Skill Gap Analysis', icon: Radar },
    { to: '/projects', label: 'Project Arena', icon: FolderGit2 },
    { to: '/passport', label: 'Skill Passport', icon: ShieldCheck },
    { to: '/achievements', label: 'Achievements', icon: Award },
    { to: '/character', label: 'Character Studio', icon: Sparkles },
    { to: '/reviewer', label: 'Reviewer Portal', icon: Compass },
    { to: '/how-it-works', label: 'How It Works', icon: HelpCircle },
    { to: '/about', label: 'About SECOND BELL', icon: Info },
    { to: '/settings', label: 'Profile & Settings', icon: Settings },
  ];

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#A8B3CF]/15 bg-[#060A14]/95 pb-[max(0.35rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
        aria-label="Mobile bottom navigation"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-0.5 px-1.5 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors ${
                    isActive ? 'bg-[#152038] text-[#64F4C3]' : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="max-w-full truncate">{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            aria-label="Open profile and workspaces drawer"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors ${
              moreOpen ? 'bg-[#152038] text-[#22D3EE]' : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <User className="h-4 w-4 shrink-0" />
            <span className="max-w-full truncate">Profile</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {moreOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Profile and workspaces navigation"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 bg-[#040711]/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-x-0 bottom-0 z-10 max-h-[85dvh] overflow-y-auto rounded-t-[24px] border-t border-[#22D3EE]/30 bg-[#080D1A] p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <PlayerAvatar user={user} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#F8FAFC]">
                      {user.created ? user.name : 'Explorer'}
                    </div>
                    <div className="truncate font-mono text-[11px] text-[#64F4C3]">
                      LV.{rank.level} · {earnedXp} XP · {user.exploringBeforeDeciding ? 'Explorer' : user.role}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close navigation sheet"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                {moreLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? 'border-[#64F4C3]/50 bg-[#152038] text-[#64F4C3]'
                            : 'border-[#A8B3CF]/12 bg-[#10182B]/80 text-[#CBD5E1] hover:border-[#22D3EE]/40 hover:text-[#F8FAFC]'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-[#A8B3CF]/15 pt-4">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onLogout?.();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/35 bg-[#1B1018] px-4 py-2.5 text-xs font-semibold text-[#FDA4AF]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenAuth?.('login');
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#64F4C3] to-[#22D3EE] px-4 py-2.5 text-xs font-bold text-[#050A14]"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Sign In / Cloud Sync</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
