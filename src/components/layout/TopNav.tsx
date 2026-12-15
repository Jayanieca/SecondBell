import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getEarnedXp, getPlayerRank } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { useSoundEngine } from '../../utils/soundEngine';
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

const CENTER_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/worlds', label: 'Worlds', end: false },
  { to: '/roadmap', label: 'Career Paths', end: true },
  { to: '/projects', label: 'Projects', end: true },
  { to: '/about', label: 'About', end: true },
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
  const [scrolled, setScrolled] = useState(false);

  const { soundEnabled, toggleSound, playClick } = useSoundEngine();

  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerClasses = isLanding
    ? scrolled
      ? 'fixed top-0 inset-x-0 z-40 border-b border-[#A8B3CF]/14 bg-[#060A14]/82 backdrop-blur-xl shadow-[0_12px_32px_-16px_rgba(2,6,18,0.88)] transition-all duration-300'
      : 'fixed top-0 inset-x-0 z-40 border-b border-transparent bg-transparent transition-all duration-300'
    : 'sticky top-0 z-40 border-b border-[#A8B3CF]/12 bg-[#060A14]/86 backdrop-blur-xl';

  return (
    <>
      <header className={headerClasses}>
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Left: Original SECOND BELL logo */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={mobileMenuOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/75 text-[#F8FAFC] hover:border-[#22D3EE] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <NavLink
              to="/"
              onClick={() => {
                playClick();
                if (isLanding) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-1 py-0.5 text-base font-bold tracking-wider text-[#F8FAFC] sm:text-lg"
            >
              <BellLogo className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
              <span className="font-[family-name:var(--font-display)] whitespace-nowrap">
                SECOND <span className="text-[#64F4C3]">BELL</span>
              </span>
            </NavLink>
          </div>

          {/* Centre: Clean single-line navigation links with smooth animated underline */}
          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label="Primary navigation"
          >
            {CENTER_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => playClick()}
                className={({ isActive }) =>
                  `relative whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#F8FAFC]'
                      : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="top-nav-underline"
                        transition={
                          user.preferences.reducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#64F4C3] via-[#22D3EE] to-[#8B5CF6]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Sound control, Search (workspace), Notifications (workspace), Sign In / Guest Profile + Avatar */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Optional Web Audio Sound Control (Muted by default) */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute ambient sound and effects' : 'Enable ambient sound and effects'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Ambient Audio: On' : 'Ambient Audio: Off (Muted)'}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                soundEnabled
                  ? 'border-[#64F4C3]/55 bg-[#0E1628]/85 text-[#64F4C3]'
                  : 'border-[#A8B3CF]/20 bg-[#0E1628]/55 text-[#A8B3CF] hover:border-[#22D3EE]/60 hover:text-[#F8FAFC]'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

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
              user.created ? (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setAuthModalOpen(true);
                  }}
                  className="flex max-w-[210px] shrink-0 items-center gap-2.5 rounded-xl border border-[#A8B3CF]/22 bg-[#0B1222]/75 py-1 pl-1.5 pr-3 text-left backdrop-blur-md transition-colors hover:border-[#64F4C3]/60"
                >
                  <PlayerAvatar user={user} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                      {user.name}
                    </div>
                    <div className="truncate font-mono text-[10px] tabular-nums text-[#64F4C3]">
                      LV.{rank.level} · {earnedXp} XP
                    </div>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#A8B3CF]/25 bg-[#0B1222]/65 px-3.5 text-xs font-medium text-[#F8FAFC] backdrop-blur-md transition-colors hover:border-[#64F4C3]/70 hover:text-[#64F4C3]"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#64F4C3]" />
                  <span>Guest Profile</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate('/character');
                }}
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
        title="Explorer Profile"
        subtitle="Start immediately in Guest Mode or manage your learning profile."
      >
        <div className="space-y-4">
          <div className="sb-surface space-y-2 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#64F4C3]">
              <UserCheck className="h-4 w-4" />
              <span>{user.created ? `Signed in as ${user.name} (Guest)` : 'Guest Mode Active'}</span>
            </div>
            <p className="m-0 text-xs text-[#A8B3CF]">
              All 48 lessons, 240 concept checks, 144 exercises, 48 bosses, and your
              Skill Passport save privately in this browser without requiring sign-in.
            </p>
          </div>

          <div className="sb-surface space-y-2 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#22D3EE]">
              <ShieldCheck className="h-4 w-4" />
              <span>Account Readiness</span>
            </div>
            <p className="m-0 text-xs text-[#A8B3CF]">
              Server session endpoints are prepared for institutional or OAuth sign-in.
              No passwords or personal emails are collected in this edition.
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
              {user.created ? 'Customize Character' : 'Create Explorer'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
