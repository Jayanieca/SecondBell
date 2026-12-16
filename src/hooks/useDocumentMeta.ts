import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { levelsById, worlds } from '../data/loadCurriculum';

interface RouteMeta {
  title: string;
  description: string;
  robots: 'index, follow' | 'noindex, nofollow';
}

const DEFAULT_DESCRIPTION =
  'An interactive learning universe where students discover technical skills, complete practical quests and prepare for their future careers.';

function resolveRouteMeta(pathname: string): RouteMeta {
  if (pathname === '/') {
    return {
      title: 'SECOND BELL — Level Up Your Skills',
      description:
        "Don't just learn skills. Level up through them. Explore six interactive worlds, complete practical quests, and prepare for technical careers.",
      robots: 'index, follow',
    };
  }

  if (pathname === '/about') {
    return {
      title: 'About | SECOND BELL',
      description:
        'Learn about the mission, story, four-pillar learning approach, and design behind SECOND BELL.',
      robots: 'index, follow',
    };
  }

  if (pathname === '/how-it-works') {
    return {
      title: 'How It Works | SECOND BELL',
      description:
        'See how SECOND BELL connects skill discovery, character identity, structured worlds, coding arenas, and AI mentoring.',
      robots: 'index, follow',
    };
  }

  if (pathname === '/worlds') {
    return {
      title: 'Explore Worlds | SECOND BELL',
      description:
        'Browse all six skill worlds and 48 progressive computing levels across Programming, Data, Cloud, Security, AI, and Internship Readiness.',
      robots: 'index, follow',
    };
  }

  const worldMatch = pathname.match(/^\/worlds\/(\d+)/);
  if (worldMatch) {
    const world = worlds[Number(worldMatch[1])];
    return {
      title: world ? `${world.name} | SECOND BELL` : 'World Explorer | SECOND BELL',
      description: world
        ? `Explore ${world.name} across ${world.levelIds.length} progressive quests, practical coding exercises, and boss challenges in SECOND BELL.`
        : 'Explore structured computing levels and practical challenges in SECOND BELL.',
      robots: 'index, follow',
    };
  }

  if (pathname === '/privacy') {
    return {
      title: 'Privacy | SECOND BELL',
      description:
        'How SECOND BELL handles guest local storage, Firebase Authentication, Cloud Firestore synchronisation, and NOVA AI interactions.',
      robots: 'index, follow',
    };
  }

  if (pathname === '/terms') {
    return {
      title: 'Terms of Use | SECOND BELL',
      description:
        'Educational usage scope, responsible use, and important limitations for the SECOND BELL learning platform.',
      robots: 'index, follow',
    };
  }

  if (pathname === '/accessibility') {
    return {
      title: 'Accessibility | SECOND BELL',
      description:
        'Keyboard navigation, reduced motion, lightweight mode, responsive design, and contrast principles in SECOND BELL.',
      robots: 'index, follow',
    };
  }

  if (pathname === '/character') {
    return {
      title: 'Character Studio | SECOND BELL',
      description: 'Personalise your SECOND BELL explorer profile and career track.',
      robots: 'noindex, nofollow',
    };
  }

  if (pathname === '/dashboard') {
    return {
      title: 'Dashboard | SECOND BELL',
      description: 'Personal XP progress, next learning step, and active career milestones.',
      robots: 'noindex, nofollow',
    };
  }

  const questMatch = pathname.match(/^\/quest\/([A-Z]\d+)/);
  if (questMatch) {
    const level = levelsById[questMatch[1]];
    return {
      title: level ? `Quest — ${level.title} | SECOND BELL` : 'Learning Quest | SECOND BELL',
      description: level?.objective || DEFAULT_DESCRIPTION,
      robots: 'noindex, nofollow',
    };
  }

  const arenaMatch = pathname.match(/^\/arena(?:\/([A-Z]\d+))?/);
  if (arenaMatch) {
    const level = arenaMatch[1] ? levelsById[arenaMatch[1]] : undefined;
    return {
      title: level ? `Coding Arena — ${level.title} | SECOND BELL` : 'Coding Arena | SECOND BELL',
      description: level?.objective || 'Interactive hands-on coding exercises in SECOND BELL.',
      robots: 'noindex, nofollow',
    };
  }

  const bossMatch = pathname.match(/^\/boss(?:\/([A-Z]\d+))?/);
  if (bossMatch) {
    const level = bossMatch[1] ? levelsById[bossMatch[1]] : undefined;
    return {
      title: level
        ? `Boss Challenge — ${level.title} | SECOND BELL`
        : 'Boss Challenge | SECOND BELL',
      description: level?.objective || 'Applied capstone challenge in SECOND BELL.',
      robots: 'noindex, nofollow',
    };
  }

  const staticPrivateTitles: Record<string, string> = {
    '/assessment': 'Skill Discovery | SECOND BELL',
    '/gaps': 'Skill Gap Analysis | SECOND BELL',
    '/roadmap': 'Career Roadmap | SECOND BELL',
    '/mentor': 'NOVA AI Mentor | SECOND BELL',
    '/projects': 'Project Arena | SECOND BELL',
    '/passport': 'Skill Passport | SECOND BELL',
    '/achievements': 'Achievements | SECOND BELL',
    '/settings': 'Settings | SECOND BELL',
    '/reviewer': 'Reviewer Portal | SECOND BELL',
  };

  return {
    title: staticPrivateTitles[pathname] ?? 'SECOND BELL — Level Up Your Skills',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, nofollow',
  };
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function useDocumentMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveRouteMeta(pathname);
    document.title = meta.title;

    const configuredSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
    const origin = configuredSiteUrl
      ? configuredSiteUrl.replace(/\/+$/, '')
      : typeof window !== 'undefined'
      ? window.location.origin
      : '';

    const canonicalUrl = origin ? `${origin}${pathname === '/' ? '/' : pathname}` : pathname;
    const socialImageUrl = origin
      ? `${origin}/brand/second-bell-social-preview.png`
      : '/brand/second-bell-social-preview.png';

    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', meta.robots);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', socialImageUrl);
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setMetaTag('name', 'twitter:image', socialImageUrl);
    setCanonicalLink(canonicalUrl);
  }, [pathname]);
}
