import { NavLink } from 'react-router-dom';
import { BellLogo } from '../artwork/BellLogo';

const EXPLORE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/worlds', label: 'Explore Worlds' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
];

const LEARNING_LINKS = [
  { to: '/assessment', label: 'Skill Discovery' },
  { to: '/roadmap', label: 'Career Roadmap' },
  { to: '/arena', label: 'Coding Arena' },
  { to: '/projects', label: 'Project Arena' },
  { to: '/mentor', label: 'AI Mentor NOVA' },
];

const ACCOUNT_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/character', label: 'Character Studio' },
  { to: '/passport', label: 'Skill Passport' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/settings', label: 'Settings' },
];

const INFO_LINKS = [
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/accessibility', label: 'Accessibility' },
];

export function Footer({
  memoryOnly,
  isAuthenticated = false,
}: {
  memoryOnly: boolean;
  isAuthenticated?: boolean;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[#A7B0C4]/14 bg-[#050914]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-7 px-4 py-9 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))] lg:items-start">
          {/* Brand Column */}
          <div className="flex items-start gap-3">
            <BellLogo className="mt-0.5 h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <div className="font-[family-name:var(--font-brand)] text-sm font-bold tracking-[0.09em] text-[#F5F3EC]">
                SECOND <span className="text-[#E9B95F]">BELL</span>
              </div>
              <p className="mt-1.5 mb-0 text-xs font-medium text-[#48D6C5]">
                Don&apos;t just learn skills. Level up through them.
              </p>
              <p className="mt-1.5 mb-0 max-w-xs text-xs leading-relaxed text-[#A7B0C4]">
                An interactive learning universe where students discover technical skills, complete
                practical quests and prepare for their future careers.
              </p>
            </div>
          </div>

          {/* EXPLORE */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E9B95F]/85">
              Explore
            </div>
            <nav aria-label="Footer explore links" className="flex flex-col gap-1.5 text-xs text-[#A7B0C4]">
              {EXPLORE_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className="w-fit transition-colors hover:text-[#48D6C5]"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* LEARNING */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#48D6C5]/85">
              Learning
            </div>
            <nav aria-label="Footer learning links" className="flex flex-col gap-1.5 text-xs text-[#A7B0C4]">
              {LEARNING_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="w-fit transition-colors hover:text-[#22D3EE]"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* ACCOUNT */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A7B0C4]/80">
              Account
            </div>
            <nav aria-label="Footer account links" className="flex flex-col gap-1.5 text-xs text-[#A7B0C4]">
              {ACCOUNT_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="w-fit transition-colors hover:text-[#F5F3EC]"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* INFORMATION */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A7B0C4]/80">
              Information
            </div>
            <nav aria-label="Footer information links" className="flex flex-col gap-1.5 text-xs text-[#A7B0C4]">
              {INFO_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="w-fit transition-colors hover:text-[#E9B95F]"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#A7B0C4]/12 pt-4 text-xs text-[#A7B0C4] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div>
              &copy; {year} <strong className="text-[#F5F3EC]">SECOND BELL</strong> · Designed and
              developed by <strong className="text-[#F5F3EC]">M. Jayanieca</strong>
            </div>
            <div className="text-[11px] text-[#A7B0C4]/75">
              Independent educational project created during an internship task for InAmigos
              Foundation (not an official product or endorsement of InAmigos Foundation).
            </div>
          </div>

          <span className="font-mono text-[11px] text-[#48D6C5]">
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
