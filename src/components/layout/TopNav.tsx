import { Suspense, lazy, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Maximize2,
  Menu,
  Minimize2,
  Search,
  UserCheck,
  Volume2,
  VolumeX,
  X,
  Cloud,
  CloudOff,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import { getEarnedXp, getPlayerRank } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { useSoundEngine } from '../../utils/soundEngine';
import { BellLogo } from '../artwork/BellLogo';
import { NotificationDrawer } from '../common/NotificationDrawer';
import { PlayerAvatar } from '../rpg/PlayerAvatar';

const GlobalSearchModal = lazy(() =>
  import('../common/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const AuthModal = lazy(() =>
  import('../auth/AuthModal').then((m) => ({ default: m.AuthModal }))
);

interface TopNavProps {
  user: UserProfile;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  cloudSyncStatus?: 'synced' | 'saving' | 'offline' | 'guest';
  lastSyncedAt?: string;
  onLogout?: () => void;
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
  cloudSyncStatus = 'guest',
  lastSyncedAt,
  onLogout,
}: TopNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { soundEnabled, toggleSound, playClick } = useSoundEngine();
  const { setInterfaceModeOverride } = useLearningJourney();
  const modeOverride = user.preferences.interfaceModeOverride ?? 'auto';
  const showModeToggle =
    location.pathname.startsWith('/quest/') ||
    location.pathname.startsWith('/arena') ||
    location.pathname.startsWith('/assessment') ||
    location.pathname.startsWith('/boss');

  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isLanding) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLanding]);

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
              state={{ explicitHome: true }}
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
                state={link.to === '/' ? { explicitHome: true } : undefined}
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
                {showModeToggle && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      const nextMode =
                        modeOverride === 'focus'
                          ? 'standard'
                          : modeOverride === 'standard'
                          ? 'auto'
                          : 'focus';
                      setInterfaceModeOverride(nextMode);
                    }}
                    title="Cycle workspace layout mode: Auto / Focus / Standard"
                    className={`hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs transition-colors sm:inline-flex ${
                      modeOverride === 'focus'
                        ? 'border-[#64F4C3]/55 bg-[#64F4C3]/12 text-[#64F4C3]'
                        : 'border-[#A8B3CF]/20 bg-[#0E1628]/85 text-[#A8B3CF] hover:border-[#22D3EE] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {modeOverride === 'focus' ? (
                      <Minimize2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>
                      {modeOverride === 'focus'
                        ? 'Focus'
                        : modeOverride === 'standard'
                        ? 'Standard'
                        : 'Auto Mode'}
                    </span>
                  </button>
                )}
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

            {/* Cloud Sync Status Indicator */}
            {user.uid ? (
              <div className="hidden items-center gap-1.5 rounded-xl border border-[#A8B3CF]/15 bg-[#0E1628]/60 px-2.5 py-1 text-[11px] font-mono sm:flex" title={`Cloud Synced: ${lastSyncedAt || 'Active'}`}>
                {cloudSyncStatus === 'synced' && (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-[#64F4C3]" />
                    <span className="text-[#64F4C3]">Synced</span>
                  </>
                )}
                {cloudSyncStatus === 'saving' && (
                  <>
                    <Cloud className="h-3.5 w-3.5 animate-pulse text-[#FBBF24]" />
                    <span className="text-[#FBBF24]">Saving...</span>
                  </>
                )}
                {cloudSyncStatus === 'offline' && (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-[#A8B3CF]" />
                    <span className="text-[#A8B3CF]">Offline</span>
                  </>
                )}
              </div>
            ) : null}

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

            {/* Auth Action: Sign In or Log Out */}
            {user.uid ? (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onLogout?.();
                }}
                title="Sign Out to Guest Mode"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/75 text-[#A8B3CF] transition-colors hover:border-[#EF4444]/60 hover:text-[#EF4444]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setAuthModalOpen(true);
                }}
                title="Sign in to save progress to cloud"
                className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#64F4C3]/35 bg-[#64F4C3]/10 px-3 text-xs font-semibold text-[#64F4C3] transition-colors hover:bg-[#64F4C3]/20 sm:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Cloud Sync</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {searchModalOpen && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            isOpen={searchModalOpen}
            onClose={() => setSearchModalOpen(false)}
            user={user}
          />
        </Suspense>
      )}

      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            open={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            onSuccess={() => {
              setAuthModalOpen(false);
              window.location.reload();
            }}
            onContinueAsGuest={() => setAuthModalOpen(false)}
            localGuestProfile={user}
          />
        </Suspense>
      )}
    </>
  );
}
