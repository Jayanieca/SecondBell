import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, Search, ShieldCheck, Sparkles, UserCheck, X } from 'lucide-react';
import { getEarnedXp, getPlayerRank } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { getGuidedJourneyAction } from '../../utils/guidedJourney';
import { BellLogo } from '../artwork/BellLogo';
import { GlobalSearchModal } from '../common/GlobalSearchModal';
import { NotificationDrawer } from '../common/NotificationDrawer';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface TopNavProps {
  user: UserProfile;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

const WORKSPACE_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/worlds', label: 'Worlds', end: false },
  { to: '/dashboard', label: 'Dashboard', end: true },
  { to: '/roadmap', label: 'Roadmap', end: true },
  { to: '/mentor', label: 'Mentor', end: true },
];

export function TopNav({
  user,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);
  const guided = getGuidedJourneyAction(user);

  const scrollToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#A8B3CF]/12 bg-[#060A14]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Zone 1: Brand */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={mobileMenuOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628] text-[#F8FAFC] hover:border-[#22D3EE] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <NavLink
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-1 py-1 text-base font-bold tracking-wider text-[#F8FAFC] sm:text-lg"
            >
              <BellLogo className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
              <span className="font-[family-name:var(--font-display)]">
                SECOND <span className="text-[#64F4C3]">BELL</span>
              </span>
            </NavLink>
          </div>

          {/* Zone 2: Concise single-line primary navigation */}
          {isLanding ? (
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Landing navigation"
            >
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium text-[#64F4C3] transition-colors hover:bg-[#152038]/80"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pathways')}
                className="whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium text-[#A8B3CF] transition-colors hover:bg-[#0E1628] hover:text-[#F8FAFC]"
              >
                Pathways
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium text-[#A8B3CF] transition-colors hover:bg-[#0E1628] hover:text-[#F8FAFC]"
              >
                About
              </button>
              <NavLink
                to="/worlds"
                className="whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium text-[#A8B3CF] transition-colors hover:bg-[#0E1628] hover:text-[#F8FAFC]"
              >
                Worlds
              </NavLink>
              <NavLink
                to="/dashboard"
                className="whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium text-[#A8B3CF] transition-colors hover:bg-[#0E1628] hover:text-[#F8FAFC]"
              >
                Dashboard
              </NavLink>
            </nav>
          ) : (
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Primary navigation"
            >
              {WORKSPACE_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#152038] text-[#64F4C3]'
                        : 'text-[#A8B3CF] hover:bg-[#0E1628] hover:text-[#F8FAFC]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Zone 3: Compact action & profile control */}
          <div className="flex shrink-0 items-center gap-2">
            {!isLanding && (
              <>
                <button
                  type="button"
                  onClick={() => setSearchModalOpen(true)}
                  aria-label="Open search"
                  className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/85 px-2.5 text-xs text-[#A8B3CF] transition-colors hover:border-[#22D3EE] hover:text-[#F8FAFC]"
                >
                  <Search className="h-4 w-4" />
                  <span className="hidden xl:inline">Search</span>
                  <kbd className="hidden rounded bg-[#152038] px-1.5 py-0.5 font-mono text-[10px] text-[#22D3EE] sm:inline">
                    ⌘K
                  </kbd>
                </button>
                <NotificationDrawer user={user} />
              </>
            )}

            {isLanding ? (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden shrink-0 whitespace-nowrap rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/80 px-3 py-1.5 text-xs font-medium text-[#A8B3CF] transition-colors hover:border-[#22D3EE] hover:text-[#F8FAFC] sm:inline-flex"
                >
                  {user.created ? `${user.name} · Guest` : 'Guest Access'}
                </button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(user.created ? guided.to : '/character')}
                >
                  <span>{user.created ? 'Continue Quest' : 'Start Adventure'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/character')}
                className="flex max-w-[205px] shrink-0 items-center gap-2 rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628] py-1 pl-1 pr-2.5 text-left transition-colors hover:border-[#22D3EE]"
              >
                <PlayerAvatar user={user} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                    {user.created ? user.name : 'Create Explorer'}
                  </div>
                  <div className="truncate font-mono text-[10px] tabular-nums text-[#FBBF24]">
                    LV.{rank.level} · {earnedXp} XP
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </header>

      <GlobalSearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} user={user} />

      <Modal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Explorer Access"
        subtitle="Start immediately in Guest Mode or inspect account readiness."
      >
        <div className="space-y-4">
          <div className="sb-surface space-y-2 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#64F4C3]">
              <UserCheck className="h-4 w-4" />
              <span>Continue as Guest (Active)</span>
            </div>
            <p className="m-0 text-xs text-[#A8B3CF]">
              All 48 lessons, 240 concept checks, 144 exercises, 48 bosses, and your
              Skill Passport save directly in this browser without requiring sign-in.
            </p>
          </div>

          <div className="sb-surface space-y-2 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#22D3EE]">
              <ShieldCheck className="h-4 w-4" />
              <span>Account Sync (Backend-Ready)</span>
            </div>
            <p className="m-0 text-xs text-[#A8B3CF]">
              Server session endpoints are prepared for future institutional or OAuth
              login. No passwords or personal emails are collected in this study edition.
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setAuthModalOpen(false);
                navigate('/dashboard');
              }}
            >
              Open Dashboard
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setAuthModalOpen(false);
                navigate('/character');
              }}
            >
              <Sparkles className="h-4 w-4" />
              {user.created ? 'Edit Explorer' : 'Continue as Guest'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
