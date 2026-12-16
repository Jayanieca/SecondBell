import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getWorldIndexForLevel, levelsById, worlds } from '../../data/loadCurriculum';

interface Crumb {
  label: string;
  to?: string;
}

const STATIC_CRUMBS: Record<string, Crumb[]> = {
  '/assessment': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Skill Assessment' }],
  '/gaps': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Skill Gap Analysis' }],
  '/roadmap': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Career Roadmap' }],
  '/mentor': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'AI Mentor NOVA' }],
  '/projects': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Project Arena' }],
  '/passport': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Skill Passport' }],
  '/achievements': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Achievements' }],
  '/reviewer': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Reviewer Portal' }],
  '/settings': [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Profile & Settings' }],
};

function resolveBreadcrumbs(pathname: string): Crumb[] | null {
  if (
    pathname === '/' ||
    pathname === '/dashboard' ||
    pathname === '/worlds' ||
    pathname === '/about' ||
    pathname === '/how-it-works' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/accessibility' ||
    pathname.startsWith('/character')
  ) {
    return null;
  }

  const worldMatch = pathname.match(/^\/worlds\/(\d+)/);
  if (worldMatch) {
    const idx = Number(worldMatch[1]);
    const world = worlds[idx];
    if (!world) return null;
    return [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'World Atlas', to: '/worlds' },
      { label: world.name },
    ];
  }

  const questMatch = pathname.match(/^\/(quest|arena|boss)\/([A-Z]\d+)/);
  if (questMatch) {
    const [, section, levelId] = questMatch;
    const level = levelsById[levelId];
    const worldIdx = Math.max(0, getWorldIndexForLevel(levelId));
    const world = worlds[worldIdx];
    const crumbs: Crumb[] = [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'World Atlas', to: '/worlds' },
    ];
    if (world) {
      crumbs.push({ label: world.name, to: `/worlds/${worldIdx}` });
    }
    if (level) {
      if (section === 'quest') {
        crumbs.push({ label: `${level.id}: ${level.title}` });
      } else {
        crumbs.push({ label: `${level.id}: ${level.title}`, to: `/quest/${level.id}` });
        crumbs.push({
          label: section === 'arena' ? 'Coding Arena' : 'Guardian Challenge',
        });
      }
    }
    return crumbs;
  }

  return STATIC_CRUMBS[pathname] ?? null;
}

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const crumbs = resolveBreadcrumbs(pathname);

  if (!crumbs || crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#A8B3CF]">
      {crumbs.map((crumb, idx) => {
        const isLast = idx === crumbs.length - 1;
        return (
          <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#A8B3CF]/50" />}
            {crumb.to && !isLast ? (
              <Link
                to={crumb.to}
                className="transition-colors hover:text-[#64F4C3]"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-semibold text-[#F8FAFC]' : undefined}>
                {crumb.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
