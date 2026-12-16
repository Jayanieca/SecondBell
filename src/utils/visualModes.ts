import { getWorldIndexForLevel, worlds } from '../data/loadCurriculum';
import { WORLD_THEMES } from '../data/worldMetadata';

export type VisualModeId =
  | 'cinematic'
  | 'character-studio'
  | 'adventure'
  | 'focus'
  | 'assessment'
  | 'developer'
  | 'challenge'
  | 'celebration'
  | 'dashboard'
  | 'workspace'
  | 'portfolio';

export interface VisualModeMeta {
  id: VisualModeId;
  label: string;
  accent: string;
  secondaryAccent: string;
  canvasBg: string;
  surfaceBg: string;
  ambientOpacity: number;
}

const MODE_CONFIGS: Record<VisualModeId, VisualModeMeta> = {
  cinematic: {
    id: 'cinematic',
    label: 'Cinematic Mode',
    accent: '#64F4C3',
    secondaryAccent: '#22D3EE',
    canvasBg: '#060A14',
    surfaceBg: '#0D1526',
    ambientOpacity: 0.9,
  },
  'character-studio': {
    id: 'character-studio',
    label: 'Character Studio',
    accent: '#64F4C3',
    secondaryAccent: '#FBBF24',
    canvasBg: '#070B17',
    surfaceBg: '#0E172B',
    ambientOpacity: 0.75,
  },
  adventure: {
    id: 'adventure',
    label: 'Adventure Mode',
    accent: '#22D3EE',
    secondaryAccent: '#64F4C3',
    canvasBg: '#060B18',
    surfaceBg: '#0E162B',
    ambientOpacity: 0.85,
  },
  focus: {
    id: 'focus',
    label: 'Focus Mode',
    accent: '#64F4C3',
    secondaryAccent: '#38BDF8',
    canvasBg: '#070B14',
    surfaceBg: '#0D1422',
    ambientOpacity: 0.35,
  },
  assessment: {
    id: 'assessment',
    label: 'Assessment Mode',
    accent: '#22D3EE',
    secondaryAccent: '#38BDF8',
    canvasBg: '#060A15',
    surfaceBg: '#0C1322',
    ambientOpacity: 0.24,
  },
  developer: {
    id: 'developer',
    label: 'Developer Workspace',
    accent: '#22D3EE',
    secondaryAccent: '#64F4C3',
    canvasBg: '#050912',
    surfaceBg: '#0C1220',
    ambientOpacity: 0.3,
  },
  challenge: {
    id: 'challenge',
    label: 'Challenge Mode',
    accent: '#FBBF24',
    secondaryAccent: '#FB7185',
    canvasBg: '#090913',
    surfaceBg: '#121526',
    ambientOpacity: 0.85,
  },
  celebration: {
    id: 'celebration',
    label: 'Reward Mode',
    accent: '#64F4C3',
    secondaryAccent: '#FBBF24',
    canvasBg: '#060D1A',
    surfaceBg: '#0E182D',
    ambientOpacity: 0.92,
  },
  dashboard: {
    id: 'dashboard',
    label: 'Personalised Workspace',
    accent: '#64F4C3',
    secondaryAccent: '#38BDF8',
    canvasBg: '#070B16',
    surfaceBg: '#0E1628',
    ambientOpacity: 0.5,
  },
  workspace: {
    id: 'workspace',
    label: 'Project Workspace',
    accent: '#38BDF8',
    secondaryAccent: '#64F4C3',
    canvasBg: '#060B16',
    surfaceBg: '#0E1526',
    ambientOpacity: 0.4,
  },
  portfolio: {
    id: 'portfolio',
    label: 'Professional Portfolio Mode',
    accent: '#38BDF8',
    secondaryAccent: '#64F4C3',
    canvasBg: '#060A13',
    surfaceBg: '#0D1524',
    ambientOpacity: 0.28,
  },
};

export function resolveVisualMode(
  pathname: string,
  options?: {
    override?: 'auto' | 'focus' | 'standard';
    celebrating?: boolean;
  }
): {
  mode: VisualModeMeta;
  worldAccent?: string;
  worldSecondary?: string;
} {
  let id: VisualModeId = 'dashboard';
  let worldIdx = -1;

  if (options?.celebrating) {
    id = 'celebration';
  } else if (pathname === '/') {
    id = 'cinematic';
  } else if (pathname.startsWith('/character')) {
    id = 'character-studio';
  } else if (pathname.startsWith('/worlds')) {
    id = 'adventure';
    const match = pathname.match(/^\/worlds\/(\d+)/);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed >= 0 && parsed < worlds.length) worldIdx = parsed;
    }
  } else if (pathname.startsWith('/quest/')) {
    id = 'focus';
    const lvl = pathname.replace('/quest/', '').split('/')[0];
    worldIdx = getWorldIndexForLevel(lvl);
  } else if (pathname.startsWith('/arena')) {
    id = 'developer';
    const lvl = pathname.replace('/arena/', '').split('/')[0];
    worldIdx = getWorldIndexForLevel(lvl);
  } else if (pathname.startsWith('/boss')) {
    id = 'challenge';
    const lvl = pathname.replace('/boss/', '').split('/')[0];
    worldIdx = getWorldIndexForLevel(lvl);
  } else if (pathname.startsWith('/assessment') || pathname.startsWith('/gaps')) {
    id = 'assessment';
  } else if (pathname.startsWith('/projects')) {
    id = 'workspace';
  } else if (pathname.startsWith('/passport') || pathname.startsWith('/reviewer')) {
    id = 'portfolio';
  } else if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/roadmap') ||
    pathname.startsWith('/mentor') ||
    pathname.startsWith('/achievements') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/about') ||
    pathname.startsWith('/how-it-works')
  ) {
    id = 'dashboard';
  }

  if (options?.override === 'focus' && id !== 'cinematic' && id !== 'celebration') {
    id = 'focus';
  } else if (
    options?.override === 'standard' &&
    (id === 'focus' || id === 'assessment')
  ) {
    id = 'dashboard';
  }

  const base = MODE_CONFIGS[id];
  const worldTheme = worldIdx >= 0 ? WORLD_THEMES[worldIdx] : undefined;

  return {
    mode: base,
    worldAccent: worldTheme?.palette.primary,
    worldSecondary: worldTheme?.palette.accent,
  };
}
