import {
  getMissingPrerequisites,
  getRoute,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
  worlds,
} from './loadCurriculum';
import type { UserProfile } from '../types/curriculum';

export type WorldStateKind = 'completed' | 'in_progress' | 'available' | 'locked';

export interface WorldThemeMeta {
  worldIndex: number;
  name: string;
  subtitle: string;
  description: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    deckTop: string;
    deckMid: string;
    cliffSide: string;
    cliffDeep: string;
    glow: string;
  };
  coords: { x: number; y: number };
}

export interface WorldConnection {
  from: number;
  to: number;
  requiredIds: string[];
  label: string;
}

export const WORLD_THEMES: WorldThemeMeta[] = [
  {
    worldIndex: 0,
    name: 'Programming Forest',
    subtitle: 'Enchanted Emerald Trail',
    description:
      'Build rock-solid coding fundamentals across logic, loops, functions, collections, C memory, and object design.',
    palette: {
      primary: '#64F4C3',
      secondary: '#10B981',
      accent: '#14B8A6',
      deckTop: '#166559',
      deckMid: '#0F4C45',
      cliffSide: '#1C353C',
      cliffDeep: '#0D1C26',
      glow: 'rgba(100, 244, 195, 0.45)',
    },
    coords: { x: 240, y: 505 },
  },
  {
    worldIndex: 1,
    name: 'DSA Mountains',
    subtitle: 'Crystal Algorithm Peaks',
    description:
      'Scale snow-capped problem-solving ridges spanning arrays, hashing, sorting, linked lists, trees, graphs, and DP.',
    palette: {
      primary: '#7DD3FC',
      secondary: '#E2E8F0',
      accent: '#38BDF8',
      deckTop: '#244675',
      deckMid: '#1C355A',
      cliffSide: '#243051',
      cliffDeep: '#121A33',
      glow: 'rgba(125, 211, 252, 0.45)',
    },
    coords: { x: 410, y: 195 },
  },
  {
    worldIndex: 2,
    name: 'Core Systems Kingdom',
    subtitle: 'Bronze Clockwork Citadel',
    description:
      'Explore hardware architecture, operating systems, SQL engines, transactions, networks, and engineering workflows.',
    palette: {
      primary: '#FBBF24',
      secondary: '#D97706',
      accent: '#F59E0B',
      deckTop: '#6A4223',
      deckMid: '#4C2E1B',
      cliffSide: '#392728',
      cliffDeep: '#1E161E',
      glow: 'rgba(251, 191, 36, 0.42)',
    },
    coords: { x: 680, y: 595 },
  },
  {
    worldIndex: 3,
    name: 'Software Builder City',
    subtitle: 'Electric Neon Metropolis',
    description:
      'Ship accessible interfaces, responsive layouts, Git workflows, browser APIs, React apps, and full-stack storage.',
    palette: {
      primary: '#38BDF8',
      secondary: '#FB7185',
      accent: '#60A5FA',
      deckTop: '#223B72',
      deckMid: '#1A2D56',
      cliffSide: '#25264E',
      cliffDeep: '#121430',
      glow: 'rgba(56, 189, 248, 0.45)',
    },
    coords: { x: 715, y: 275 },
  },
  {
    worldIndex: 4,
    name: 'AI Dimension',
    subtitle: 'Cosmic Neural Expanse',
    description:
      'Traverse linear algebra, probability, Python data tooling, classical ML, neural networks, and grounded AI agents.',
    palette: {
      primary: '#C084FC',
      secondary: '#22D3EE',
      accent: '#8B5CF6',
      deckTop: '#412578',
      deckMid: '#2D1A56',
      cliffSide: '#281B4D',
      cliffDeep: '#140E2C',
      glow: 'rgba(192, 132, 252, 0.45)',
    },
    coords: { x: 1045, y: 200 },
  },
  {
    worldIndex: 5,
    name: 'Internship Citadel',
    subtitle: 'Golden Summit Fortress',
    description:
      'Master Linux, Docker, CI/CD, defensive security, system design, interviews, and your capstone defence.',
    palette: {
      primary: '#FBBF24',
      secondary: '#F8FAFC',
      accent: '#3B82F6',
      deckTop: '#31447E',
      deckMid: '#1E2C59',
      cliffSide: '#262848',
      cliffDeep: '#10142A',
      glow: 'rgba(251, 191, 36, 0.5)',
    },
    coords: { x: 1145, y: 530 },
  },
];

export const WORLD_CONNECTIONS: WorldConnection[] = [
  { from: 0, to: 1, requiredIds: ['P4'], label: 'Unlock via P4' },
  { from: 0, to: 2, requiredIds: ['P2'], label: 'Unlock via P2' },
  { from: 0, to: 3, requiredIds: ['P1'], label: 'Unlock via P1' },
  { from: 0, to: 4, requiredIds: ['P4', 'P5'], label: 'Unlock via P4 / P5' },
  { from: 2, to: 3, requiredIds: ['C4', 'C6'], label: 'Backend & APIs (C4, C6)' },
  { from: 2, to: 5, requiredIds: ['C4', 'C6'], label: 'Systems & Security (C4, C6)' },
  { from: 3, to: 5, requiredIds: ['S4'], label: 'Git & Portfolio (S4)' },
  { from: 4, to: 5, requiredIds: [], label: 'Capstone Pathways' },
];

export interface WorldProgressSnapshot {
  worldIndex: number;
  state: WorldStateKind;
  totalLevels: number;
  completedLevels: number;
  startedLevels: number;
  passedQuizzes: number;
  totalXp: number;
  earnedXp: number;
  onRouteCount: number;
  isOnCareerRoute: boolean;
  skillsTaught: string[];
  eligibleLevelIds: string[];
  missingPrerequisites: string[];
  recommendedQuestId: string;
}

export function getWorldSnapshot(
  worldIndex: number,
  user: UserProfile
): WorldProgressSnapshot {
  const world = worlds[worldIndex];
  const levelIds = world?.levelIds ?? [];
  const routeSeq = getRoute(user.role).sequence;

  let completedLevels = 0;
  let startedLevels = 0;
  let passedQuizzes = 0;
  let totalXp = 0;
  let earnedXp = 0;
  let onRouteCount = 0;

  const eligibleLevelIds: string[] = [];
  const skillSet = new Set<string>();

  for (const id of levelIds) {
    const lvl = levelsById[id];
    if (!lvl) continue;

    totalXp += lvl.xp;
    for (const topic of lvl.topics ?? []) {
      if (skillSet.size < 8) skillSet.add(topic);
    }
    if (routeSeq.includes(id)) onRouteCount += 1;

    const completed = isLevelCompleted(id, user);
    const quizPassed = hasPassedQuiz(id, user);
    const hasPractice = (user.practiceDone[id]?.length ?? 0) > 0;
    const hasBoss = Boolean(user.bossCleared[id]);
    const hasScore = Object.hasOwn(user.scores, id);
    const demoStarted = id === 'P1' && user.demo;

    if (completed) {
      completedLevels += 1;
      earnedXp += lvl.xp;
    }
    if (quizPassed) passedQuizzes += 1;
    if (completed || quizPassed || hasPractice || hasBoss || hasScore || demoStarted) {
      startedLevels += 1;
    }

    if (getMissingPrerequisites(id, user).length === 0) {
      eligibleLevelIds.push(id);
    }
  }

  // Entry levels = levels whose prerequisites are exclusively external to this world
  const entryLevels = levelIds.filter((id) => {
    const reqs = levelsById[id]?.requires ?? [];
    return reqs.every((r) => !levelIds.includes(r));
  });

  // Collect exact missing external prerequisites if the world has no unlocked entry yet
  const missingSet = new Set<string>();
  if (eligibleLevelIds.length === 0) {
    for (const entryId of entryLevels) {
      for (const reqId of getMissingPrerequisites(entryId, user)) {
        missingSet.add(reqId);
      }
    }
  }

  let state: WorldStateKind = 'locked';
  if (levelIds.length > 0 && completedLevels === levelIds.length) {
    state = 'completed';
  } else if (startedLevels > 0) {
    state = 'in_progress';
  } else if (eligibleLevelIds.length > 0) {
    state = 'available';
  }

  // Recommended next quest inside this world:
  // 1) Incomplete eligible level on active career route
  // 2) Incomplete eligible level in this world
  // 3) Earliest unmet prerequisite (if world is locked) or first level
  const incompleteEligible = eligibleLevelIds.filter((id) => !isLevelCompleted(id, user));
  const routeCandidate = incompleteEligible.find((id) => routeSeq.includes(id));
  const recommendedQuestId =
    routeCandidate ??
    incompleteEligible[0] ??
    [...missingSet][0] ??
    levelIds[0] ??
    'P1';

  return {
    worldIndex,
    state,
    totalLevels: levelIds.length,
    completedLevels,
    startedLevels,
    passedQuizzes,
    totalXp,
    earnedXp,
    onRouteCount,
    isOnCareerRoute: onRouteCount > 0,
    skillsTaught: [...skillSet],
    eligibleLevelIds,
    missingPrerequisites: [...missingSet],
    recommendedQuestId,
  };
}

export function getActivePlayerWorldIndex(user: UserProfile): number {
  const lastWorld = worlds.findIndex((w) => w.levelIds.includes(user.last));
  const snapshots = worlds.map((_, idx) => getWorldSnapshot(idx, user));

  if (lastWorld >= 0 && snapshots[lastWorld]?.state !== 'locked') {
    return lastWorld;
  }

  const inProgress = snapshots.find((s) => s.state === 'in_progress');
  if (inProgress) return inProgress.worldIndex;

  const available = snapshots.find((s) => s.state === 'available');
  return available ? available.worldIndex : 0;
}

export type QuestNodeArchetype =
  | 'completed'
  | 'boss_ready'
  | 'practice_quest'
  | 'checkpoint'
  | 'learning_quest';

const CHECKPOINT_IDS = new Set([
  'P1',
  'P4',
  'P7',
  'D1',
  'D5',
  'C3',
  'C4',
  'S4',
  'A3',
  'A4',
  'I6',
  'I7',
]);

const SUMMIT_BOSS_IDS = new Set(['P9', 'D8', 'C7', 'S8', 'A8', 'I8']);

export function getQuestNodeArchetype(
  levelId: string,
  user: UserProfile
): QuestNodeArchetype {
  if (isLevelCompleted(levelId, user)) return 'completed';
  const quizPassed = hasPassedQuiz(levelId, user);
  const practiceDone = hasCompletedPractice(levelId, user);
  if ((quizPassed && practiceDone && !user.bossCleared[levelId]) || SUMMIT_BOSS_IDS.has(levelId)) {
    return 'boss_ready';
  }
  if (quizPassed && !practiceDone) return 'practice_quest';
  if (CHECKPOINT_IDS.has(levelId)) return 'checkpoint';
  return 'learning_quest';
}
