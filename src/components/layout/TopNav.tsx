import { Suspense, lazy, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import type { AuthSyncOptions, AuthSyncOutcome } from '../../hooks/useUserProfile';
import { getEarnedXp, getPlayerRank } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { consumePendingRedirect, setPendingRedirect } from '../../utils/authRedirect';
import type { User as FirebaseUser } from '../../utils/firebase';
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
  cloudSyncError?: string | null;
  lastSyncedAt?: string;
  onPrepareAuthSync?: (options: AuthSyncOptions) => void;
  onSyncAuthenticatedUser?: (
    user: FirebaseUser,
    options?: AuthSyncOptions
  ) => Promise<AuthSyncOutcome>;
  onRetryCloudSync?: () => Promise<boolean>;
  onLogout?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
}

const CENTER_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/worlds', label: 'Explore Worlds', end: false },
  { to: '/about', label: 'About', end: true },
  { to: '/how-it-works', label: 'How It Works', end: true },
];

export function TopNav({
  user,
  mobileMenuOpen,
  onToggleMobileMenu,
  cloudSyncStatus = 'guest',
  cloudSyncError,
  lastSyncedAt,
  onPrepareAuthSync,
  onSyncAuthenticatedUser,
  onRetryCloudSync,
  onLogout,
  onOpenAuth,
}: TopNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { soundEnabled, toggleSound, playClick } = useSoundEngine();
  const { nextAction, setInterfaceModeOverride } = useLearningJourney();
  const modeOverride = user.preferences.interfaceModeOverride ?? 'auto';
  const showModeToggle =
    location.pathname.startsWith('/quest/') ||
    location.pathname.startsWith('/arena') ||
    location.pathname.startsWith('/assessment') ||
    location.pathname.startsWith('/boss');

  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);
  const isAuthenticated = Boolean(user.uid);
  const continueDestination = user.created ? nextAction.to : '/character';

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
      ? 'fixed top-0 inset-x-0 z-40 border-b border-[#A8B3CF]/14 bg-[#060A14]/84 backdrop-blur-xl shadow-[0_12px_32px_-16px_rgba(2,6,18,0.88)] transition-all duration-300'
      : 'fixed top-0 inset-x-0 z-40 border-b border-transparent bg-transparent transition-all duration-300'
    : 'sticky top-0 z-40 border-b border-[#A8B3CF]/12 bg-[#060A14]/88 backdrop-blur-xl';

  const openSignIn = (mode: 'login' | 'register' = 'login') => {
    playClick();
    if (onOpenAuth) {
      onOpenAuth(mode);
      return;
    }
    if (!isLanding && location.pathname !== '/') {
      setPendingRedirect(`${location.pathname}${location.search}`);
    } else {
      consumePendingRedirect();
    }
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <>
      <header className={headerClasses}>
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          {/* Left: Brand Lockup */}
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
            {!isLanding && (
              <button
                type="button"
                onClick={onToggleMobileMenu}
                aria-label={mobileMenuOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/75 text-[#F8FAFC] hover:border-[#22D3EE] sm:h-9 sm:w-9 lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            )}

            <NavLink
              to="/"
              onClick={() => {
                playClick();
                if (isLanding) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-0.5 py-0.5 text-sm font-bold tracking-wider text-[#F5F3EC] sm:gap-2.5 sm:px-1 sm:text-lg"
            >
              <BellLogo className="h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
              <span className="font-[family-name:var(--font-brand)] tracking-[0.08em] whitespace-nowrap">
                SECOND <span className="text-[#E9B95F]">BELL</span>
              </span>
            </NavLink>
          </div>

          {/* Centre: Clean Single-Row Links */}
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
                  `relative shrink-0 whitespace-nowrap py-1.5 text-sm font-medium transition-colors duration-200 ${
                    isActive ? 'text-[#F8FAFC]' : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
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

          {/* Right: Clean Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute ambient sound and effects' : 'Enable ambient sound and effects'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Ambient Audio: On' : 'Ambient Audio: Off'}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors sm:h-9 sm:w-9 ${
                soundEnabled
                  ? 'border-[#64F4C3]/55 bg-[#0E1628]/85 text-[#64F4C3]'
                  : 'border-[#A8B3CF]/20 bg-[#0E1628]/55 text-[#A8B3CF] hover:border-[#22D3EE]/60 hover:text-[#F8FAFC]'
              } ${isLanding ? 'hidden min-[380px]:inline-flex' : ''}`}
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
                    className={`hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs transition-colors md:inline-flex ${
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
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/85 text-xs text-[#A8B3CF] transition-colors hover:border-[#22D3EE] hover:text-[#F8FAFC] sm:h-9 sm:w-auto sm:px-2.5"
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

            {isAuthenticated ? (
              <>
                {!isLanding && (
                  <button
                    type="button"
                    disabled={cloudSyncStatus !== 'offline' || !onRetryCloudSync}
                    onClick={() => {
                      if (cloudSyncStatus === 'offline' && onRetryCloudSync) {
                        void onRetryCloudSync();
                      }
                    }}
                    className={`hidden h-9 items-center gap-1.5 rounded-xl border px-2.5 font-mono text-[11px] sm:inline-flex ${
                      cloudSyncStatus === 'offline'
                        ? 'cursor-pointer border-[#FBBF24]/40 bg-[#1B1406]/80 hover:border-[#FBBF24]'
                        : 'cursor-default border-[#A8B3CF]/15 bg-[#0E1628]/70'
                    }`}
                    title={
                      cloudSyncError
                        ? `Sync issue: ${cloudSyncError} (Click to retry)`
                        : lastSyncedAt
                        ? `Cloud synced at ${lastSyncedAt}`
                        : 'Cloud sync active'
                    }
                  >
                    {cloudSyncStatus === 'offline' ? (
                      <CloudOff className="h-3.5 w-3.5 text-[#FBBF24]" />
                    ) : (
                      <Cloud
                        className={`h-3.5 w-3.5 ${
                          cloudSyncStatus === 'saving' ? 'text-[#FBBF24]' : 'text-[#64F4C3]'
                        }`}
                      />
                    )}
                    <span className={cloudSyncStatus === 'offline' ? 'text-[#FDE68A]' : 'text-[#CBD5E1]'}>
                      {cloudSyncStatus === 'saving'
                        ? 'Saving'
                        : cloudSyncStatus === 'offline'
                        ? 'Retry Sync'
                        : 'Synced'}
                    </span>
                  </button>
                )}

                {isLanding && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      navigate(continueDestination);
                    }}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#64F4C3] to-[#22D3EE] px-3 text-xs font-bold text-[#050A14] transition-transform hover:-translate-y-0.5 sm:h-9 sm:px-4"
                  >
                    <span className="hidden min-[380px]:inline">Continue Learning</span>
                    <span className="min-[380px]:hidden">Continue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    navigate(isLanding ? '/dashboard' : '/character');
                  }}
                  title={isLanding ? 'Open Dashboard' : 'Customize Explorer'}
                  className="flex max-w-[190px] shrink-0 items-center gap-2 rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628] py-1 pr-1.5 pl-1 text-left transition-colors hover:border-[#22D3EE] sm:pr-2.5"
                >
                  <PlayerAvatar user={user} size="sm" />
                  <div className="hidden min-w-0 sm:block">
                    <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                      {user.created ? user.name : 'Explorer'}
                    </div>
                    <div className="truncate font-mono text-[10px] tabular-nums text-[#64F4C3]">
                      LV.{rank.level} · {earnedXp} XP
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onLogout?.();
                  }}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#0E1628]/75 text-[#A8B3CF] transition-colors hover:border-[#EF4444]/60 hover:text-[#EF4444] sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openSignIn('login')}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#A8B3CF]/25 bg-[#0B1222]/70 px-2.5 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#22D3EE] hover:text-[#64F4C3] sm:h-9 sm:px-3.5"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    navigate(continueDestination);
                  }}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#64F4C3] to-[#22D3EE] px-2.5 text-xs font-bold text-[#050A14] transition-transform hover:-translate-y-0.5 sm:h-9 sm:px-4"
                >
                  <span className="hidden min-[380px]:inline">
                    {user.created ? 'Continue Learning' : 'Get Started'}
                  </span>
                  <span className="min-[380px]:hidden">
                    {user.created ? 'Learn' : 'Start'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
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
            initialMode={authMode}
            onClose={() => setAuthModalOpen(false)}
            onPrepareAuthSync={onPrepareAuthSync}
            onSyncAuthenticatedUser={onSyncAuthenticatedUser}
            onSuccess={(profile) => {
              setAuthModalOpen(false);
              const pending = consumePendingRedirect();
              if (pending && pending !== location.pathname) {
                navigate(pending);
              } else if (isLanding) {
                navigate(profile?.created ? '/dashboard' : '/character');
              }
            }}
            onContinueAsGuest={() => {
              consumePendingRedirect();
              setAuthModalOpen(false);
            }}
            localGuestProfile={user}
          />
        </Suspense>
      )}
    </>
  );
}
