import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import type { UserProfile } from '../../types/curriculum';
import { consumePendingRedirect, setPendingRedirect } from '../../utils/authRedirect';
import { resolveVisualMode } from '../../utils/visualModes';
import { AmbientEnvironment } from '../environment/AmbientEnvironment';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { NovaFloatingWidget } from '../mentor/NovaFloatingWidget';
import { Breadcrumbs } from './Breadcrumbs';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';

const AuthModal = lazy(() =>
  import('../auth/AuthModal').then((m) => ({ default: m.AuthModal }))
);

interface AppLayoutProps {
  user: UserProfile;
  memoryOnly: boolean;
  cloudSyncStatus?: 'synced' | 'saving' | 'offline' | 'guest';
  lastSyncedAt?: string;
  onLogout?: () => void;
  children: ReactNode;
}

export function AppLayout({
  user,
  memoryOnly,
  cloudSyncStatus,
  lastSyncedAt,
  onLogout,
  children,
}: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const location = useLocation();
  const navigate = useNavigate();
  const { celebrating, nextAction } = useLearningJourney();

  useEffect(() => {
    const syncVisibility = () => {
      document.documentElement.classList.toggle('sb-tab-hidden', document.hidden);
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      document.documentElement.classList.remove('sb-tab-hidden');
    };
  }, []);

  const visual = resolveVisualMode(location.pathname, {
    override: user.preferences.interfaceModeOverride ?? 'auto',
    celebrating,
  });
  const isLanding = location.pathname === '/';
  const isCharacterStudio = location.pathname.startsWith('/character');
  const isWorldMapRoute =
    location.pathname === '/worlds' || location.pathname.startsWith('/worlds/');
  const isActiveAssessment =
    location.pathname === '/assessment' && Boolean(user.diagnosticDraft);

  const isFocusedLearningRoute =
    location.pathname.startsWith('/quest/') ||
    location.pathname.startsWith('/arena') ||
    location.pathname.startsWith('/boss') ||
    isActiveAssessment;

  const showMobileBottomNav = !isLanding && !isCharacterStudio && !isFocusedLearningRoute;

  const hideDesktopSidebar =
    isLanding ||
    isCharacterStudio ||
    isWorldMapRoute ||
    isActiveAssessment ||
    visual.mode.id === 'focus' ||
    location.pathname === '/about' ||
    location.pathname === '/how-it-works' ||
    location.pathname.startsWith('/quest/') ||
    location.pathname.startsWith('/arena') ||
    location.pathname.startsWith('/boss');

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    const continueDestination = user.created ? nextAction.to : '/character';
    if (!isLanding && location.pathname !== '/') {
      setPendingRedirect(`${location.pathname}${location.search}`);
    } else {
      setPendingRedirect(continueDestination);
    }
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  if (isCharacterStudio) {
    return (
      <div
        data-visual-mode={visual.mode.id}
        className="relative flex min-h-screen flex-col text-[#F8FAFC]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[#64F4C3] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#050A14] focus:shadow-xl"
        >
          Skip to main content
        </a>
        <main id="main-content" tabIndex={-1} className="w-full flex-1 focus:outline-none">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div
      data-visual-mode={visual.mode.id}
      data-low-perf={user.preferences.lowPerformanceMode ? 'true' : undefined}
      className="relative flex min-h-screen flex-col text-[#F8FAFC]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[#64F4C3] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#050A14] focus:shadow-xl"
      >
        Skip to main content
      </a>

      {!isLanding && (
        <AmbientEnvironment
          mode={visual.mode}
          worldAccent={visual.worldAccent}
          worldSecondary={visual.worldSecondary}
          reducedMotion={user.preferences.reducedMotion}
          lowPerformanceMode={user.preferences.lowPerformanceMode}
        />
      )}

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopNav
          user={user}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          cloudSyncStatus={cloudSyncStatus}
          lastSyncedAt={lastSyncedAt}
          onLogout={onLogout}
          onOpenAuth={handleOpenAuth}
        />

        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-[#040711]/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-y-0 left-0 z-10 w-[min(290px,85vw)] overflow-y-auto border-r border-[#A8B3CF]/15 bg-[#060A14]/95 p-4 backdrop-blur-xl"
              >
                <Sidebar
                  user={user}
                  onNavigate={() => setMobileMenuOpen(false)}
                  onOpenAuth={handleOpenAuth}
                  onLogout={onLogout}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {isLanding || isWorldMapRoute ? (
          <main id="main-content" tabIndex={-1} className="w-full flex-1 focus:outline-none">
            {isWorldMapRoute && (
              <div className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 sm:pt-5">
                <Breadcrumbs />
              </div>
            )}
            {children}
          </main>
        ) : (
          <div className="mx-auto flex w-full max-w-[1400px] flex-1 gap-7 px-3 py-5 sm:px-6 sm:py-8">
            {!hideDesktopSidebar && (
              <div
                className={`hidden shrink-0 transition-all duration-200 lg:block ${
                  sidebarCollapsed ? 'w-[72px]' : 'w-[252px]'
                }`}
              >
                <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
                  <Sidebar
                    user={user}
                    collapsed={sidebarCollapsed}
                    onToggleCollapsed={() => setSidebarCollapsed((prev) => !prev)}
                    onOpenAuth={handleOpenAuth}
                    onLogout={onLogout}
                  />
                </div>
              </div>
            )}

            <main
              id="main-content"
              tabIndex={-1}
              className={`min-w-0 flex-1 focus:outline-none ${
                showMobileBottomNav ? 'pb-24 lg:pb-0' : 'pb-6 lg:pb-0'
              }`}
            >
              <Breadcrumbs />
              <motion.div
                key={location.pathname}
                initial={
                  user.preferences.reducedMotion || user.preferences.lowPerformanceMode
                    ? false
                    : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: user.preferences.lowPerformanceMode ? 0.08 : 0.24,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {children}
              </motion.div>
            </main>
          </div>
        )}

        {!isWorldMapRoute && (
          <Footer memoryOnly={memoryOnly} isAuthenticated={Boolean(user.uid)} />
        )}
        {!isLanding && !isWorldMapRoute && !isActiveAssessment && (
          <NovaFloatingWidget user={user} bottomNavVisible={showMobileBottomNav} />
        )}
        {showMobileBottomNav && (
          <MobileBottomNav
            user={user}
            onOpenAuth={handleOpenAuth}
            onLogout={onLogout}
          />
        )}

        {authModalOpen && (
          <Suspense fallback={null}>
            <AuthModal
              open={authModalOpen}
              initialMode={authMode}
              onClose={() => setAuthModalOpen(false)}
              onSuccess={(profile) => {
                setAuthModalOpen(false);
                const pending = consumePendingRedirect();
                if (pending && pending !== location.pathname) {
                  navigate(pending);
                } else if (profile?.created && isLanding) {
                  navigate('/dashboard');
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
      </div>
    </div>
  );
}
