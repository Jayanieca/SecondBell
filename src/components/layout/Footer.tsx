import { NavLink } from 'react-router-dom';
import { BellLogo } from '../artwork/BellLogo';

const FOOTER_LINKS = [
  { to: '/worlds', label: 'World Map' },
  { to: '/character', label: 'Character Studio' },
  { to: '/assessment', label: 'Assessment' },
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/projects', label: 'Projects' },
  { to: '/passport', label: 'Skill Passport' },
  { to: '/about', label: 'About' },
  { to: '/settings', label: 'Settings' },
];

export function Footer({ memoryOnly }: { memoryOnly: boolean }) {
  return (
    <footer className="border-t border-[#A8B3CF]/12 bg-[#060A14]/90">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BellLogo className="h-7 w-7 shrink-0" />
            <div>
              <div className="font-[family-name:var(--font-display)] text-sm font-bold tracking-wider text-[#F8FAFC]">
                SECOND <span className="text-[#64F4C3]">BELL</span>
              </div>
              <p className="m-0 text-xs text-[#A8B3CF]">
                Don’t just learn skills. Level up through them.
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A8B3CF]">
            {FOOTER_LINKS.map((item) => (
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/10 pt-4 text-xs text-[#A8B3CF]/85">
          <span>
            Designed and developed by <strong className="text-[#F8FAFC]">M. Jayanieca</strong> · Track B
          </span>
          <span className="font-mono text-[11px] text-[#64F4C3]">
            {memoryOnly
              ? 'Session-only storage (no tracking)'
              : 'Guest progress stored locally in browser'}
          </span>
        </div>
      </div>
    </footer>
  );
}
