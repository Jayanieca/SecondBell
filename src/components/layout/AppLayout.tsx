import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { UserProfile } from '../../types/curriculum';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { NovaFloatingWidget } from '../mentor/NovaFloatingWidget';
import { MobileBottomNav } from '../common/MobileBottomNav';

interface AppLayoutProps {
  user: UserProfile;
  memoryOnly: boolean;
  children: ReactNode;
}

export function AppLayout({ user, memoryOnly, children }: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const hideDesktopSidebar =
    location.pathname === '/' ||
    location.pathname === '/about' ||
    location.pathname === '/character' ||
    location.pathname.startsWith('/quest/');

  return (
    <div className="flex min-h-screen flex-col bg-[#080D1A] text-[#F8FAFC]">
      <TopNav
        user={user}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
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
              transition={{ duration: 0.2 }}
              className="fixed inset-y-0 left-0 z-10 w-[290px] overflow-y-auto border-r border-[#A8B3CF]/20 bg-[#080D1A] p-4"
            >
              <Sidebar user={user} onNavigate={() => setMobileMenuOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="mx-auto flex w-full max-w-[1400px] flex-1 gap-7 px-4 py-6 sm:px-6 sm:py-8">
        {!hideDesktopSidebar && (
          <div
            className={`hidden shrink-0 transition-all duration-200 lg:block ${
              sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'
            }`}
          >
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
              <Sidebar
                user={user}
                collapsed={sidebarCollapsed}
                onToggleCollapsed={() => setSidebarCollapsed((prev) => !prev)}
              />
            </div>
          </div>
        )}

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
          <motion.div
            key={location.pathname}
            initial={user.preferences.reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <Footer memoryOnly={memoryOnly} />
      <NovaFloatingWidget user={user} />
      <MobileBottomNav user={user} />
    </div>
  );
}
