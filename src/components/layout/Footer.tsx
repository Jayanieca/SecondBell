import { NavLink } from 'react-router-dom';
import { worlds } from '../../data/loadCurriculum';
import { BellLogo } from '../artwork/BellLogo';

export function Footer({ memoryOnly }: { memoryOnly: boolean }) {
  return (
    <footer className="border-t border-[#A8B3CF]/15 bg-[#080D1A]">
      <div className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand & Tagline */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BellLogo className="h-8 w-8" />
              <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-wider text-[#F8FAFC]">
                SECOND <span className="text-[#64F4C3]">BELL</span>
              </span>
            </div>
            <p className="m-0 text-sm font-medium text-[#F8FAFC]">
              Don’t just learn skills. Level up through them.
            </p>
            <p className="m-0 max-w-xs text-xs text-[#A8B3CF]">
              A gamified technical skill-development and internship preparation platform
              for college students across engineering and computing departments.
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <div className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
              Quick Navigation
            </div>
            <ul className="m-0 list-none space-y-2 p-0 text-xs text-[#A8B3CF]">
              <li>
                <NavLink to="/" className="hover:text-[#F8FAFC]">
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/character" className="hover:text-[#F8FAFC]">
                  Character Creation
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard" className="hover:text-[#F8FAFC]">
                  Player Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/assessment" className="hover:text-[#F8FAFC]">
                  Skill Assessment
                </NavLink>
              </li>
              <li>
                <NavLink to="/gaps" className="hover:text-[#F8FAFC]">
                  Skill Gap Analysis
                </NavLink>
              </li>
              <li>
                <NavLink to="/roadmap" className="hover:text-[#F8FAFC]">
                  Career Roadmap
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Learning Worlds */}
          <div>
            <div className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              Learning Worlds
            </div>
            <ul className="m-0 list-none space-y-2 p-0 text-xs text-[#A8B3CF]">
              {worlds.map((world, idx) => (
                <li key={world.name}>
                  <NavLink to={`/worlds/${idx}`} className="hover:text-[#F8FAFC]">
                    {world.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources & Privacy */}
          <div>
            <div className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
              Resources & Project
            </div>
            <ul className="m-0 list-none space-y-2 p-0 text-xs text-[#A8B3CF]">
              <li>
                <NavLink to="/arena/P1" className="hover:text-[#F8FAFC]">
                  Coding Arena
                </NavLink>
              </li>
              <li>
                <NavLink to="/projects" className="hover:text-[#F8FAFC]">
                  Project Arena
                </NavLink>
              </li>
              <li>
                <NavLink to="/mentor" className="hover:text-[#F8FAFC]">
                  AI Mentor
                </NavLink>
              </li>
              <li>
                <NavLink to="/passport" className="hover:text-[#F8FAFC]">
                  Skill Passport
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className="hover:text-[#F8FAFC]">
                  About the Project
                </NavLink>
              </li>
              <li>
                <NavLink to="/settings" className="hover:text-[#F8FAFC]">
                  Privacy & Local Storage
                </NavLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#A8B3CF]/15 pt-6 text-xs text-[#A8B3CF]">
          <div className="space-y-1">
            <p className="m-0 text-[#F8FAFC]">
              Designed and developed by <strong>M. Jayanieca</strong>
            </p>
            <p className="m-0">
              Independent student educational project · Track B · No external
              institutional endorsement implied.
            </p>
          </div>

          <div className="text-right font-mono">
            <div className="text-[#64F4C3]">
              {memoryOnly
                ? 'Privacy: Session-only fallback (no tracking)'
                : 'Privacy: Guest data stays in your browser'}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
