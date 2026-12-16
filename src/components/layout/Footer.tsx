import { NavLink } from 'react-router-dom';
import { BellLogo } from '../artwork/BellLogo';

const ESSENTIAL_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/worlds', label: 'Worlds' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/roadmap', label: 'Career Paths' },
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
];

const RESOURCE_LINKS = [
  { to: '/assessment', label: 'Skill Assessment' },
  { to: '/arena', label: 'Coding Arena' },
  { to: '/mentor', label: 'AI Mentor NOVA' },
  { to: '/passport', label: 'Skill Passport' },
  { to: '/settings', label: 'Privacy & Storage' },
];

export function Footer({
  memoryOnly,
  isAuthenticated = false,
}: {
  memoryOnly: boolean;
  isAuthenticated?: boolean;
}) {
  return (
    <footer className="relative z-10 border-t border-[#A8B3CF]/12 bg-[#050914]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="grid gap-6 md:grid-cols-[1.2fr_1fr_1fr] md:items-start">
          {/* Brand */}
          <div className="flex items-start gap-3">
            <BellLogo className="mt-0.5 h-8 w-8 shrink-0" />
            <div>
              <div className="font-[family-name:var(--font-display)] text-sm font-bold tracking-wider text-[#F8FAFC]">
                SECOND <span className="text-[#64F4C3]">BELL</span>
              </div>
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                Don’t just learn skills. Level up through them.
              </p>
            </div>
          </div>

          {/* Essential Navigation */}
          <div className="space-y-2">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8B3CF]/70">
              Navigation
            </div>
            <nav aria-label="Essential footer navigation" className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#A8B3CF]">
              {ESSENTIAL_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="whitespace-nowrap transition-colors hover:text-[#64F4C3]"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Learning Resources & Privacy */}
          <div className="space-y-2">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8B3CF]/70">
              Learning Resources & Privacy
            </div>
            <nav aria-label="Learning resources and privacy" className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#A8B3CF]">
              {RESOURCE_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="whitespace-nowrap transition-colors hover:text-[#22D3EE]"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/10 pt-4 text-xs text-[#A8B3CF]/85">
          <span>
            Designed and developed by <strong className="text-[#F8FAFC]">M. Jayanieca</strong> · Independent educational project for InAmigos Foundation internship showcase
          </span>
          <span className="font-mono text-[11px] text-[#64F4C3]">
            {isAuthenticated
              ? 'Sync: Cloud Firestore account backup enabled'
              : memoryOnly
              ? 'Privacy: Session-only memory (no tracking)'
              : 'Privacy: Guest progress saved locally in browser'}
          </span>
        </div>
      </div>
    </footer>
  );
}
