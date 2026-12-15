import {
  getMissingPrerequisites,
  getNextEligibleQuest,
  getRoute,
  getWorldIndexForLevel,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
  worlds,
} from './loadCurriculum';
import type { UserProfile } from '../types/curriculum';

export type WorldStateKind = 'completed' | 'in_progress' | 'available' | 'locked';

export interface MapPoint {
  x: number;
  y: number;
}

export interface WorldThemeMeta {
  worldIndex: number;
  name: string;
  subtitle: string;
  regionZone: string;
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
  /** Anchor coordinates on the 2000 x 1300 panoramic universe canvas */
  coords: MapPoint;
  /** Landing pad where the player character stands when visiting this world */
  characterAnchor: MapPoint;
}

export interface WorldConnection {
  from: number;
  to: number;
  requiredIds: string[];
  label: string;
  bridgeType: 'stone' | 'crystal' | 'viaduct' | 'neon' | 'portal' | 'golden';
  controlPoint: MapPoint;
}

export type LandmarkMotif =
  | 'cabin'
  | 'fork'
  | 'grove'
  | 'lodge'
  | 'tree'
  | 'workshop'
  | 'library'
  | 'outpost'
  | 'tower'
  | 'array'
  | 'cavern'
  | 'stair'
  | 'chain'
  | 'bastion'
  | 'branch_tree'
  | 'constellation'
  | 'sanctum'
  | 'keep'
  | 'clock_tower'
  | 'vault'
  | 'conduit'
  | 'lock_chamber'
  | 'bridge'
  | 'guild'
  | 'plaza'
  | 'grid_tower'
  | 'lab'
  | 'spire'
  | 'gateway'
  | 'studio'
  | 'core'
  | 'skyport'
  | 'observatory'
  | 'prism'
  | 'neural_core'
  | 'portal'
  | 'nexus'
  | 'citadel_gate'
  | 'dock'
  | 'watchtower'
  | 'rotunda'
  | 'gallery'
  | 'chambers'
  | 'arena';

export interface LevelLandmarkMeta {
  levelId: string;
  worldIndex: number;
  landmarkName: string;
  motif: LandmarkMotif;
  coords: MapPoint;
}

export const UNIVERSE_WIDTH = 2000;
export const UNIVERSE_HEIGHT = 1300;
export const REGION_WIDTH = 1280;
export const REGION_HEIGHT = 720;

export const WORLD_THEMES: WorldThemeMeta[] = [
  {
    worldIndex: 0,
    name: 'Programming Forest',
    subtitle: 'Enchanted Emerald Trail',
    regionZone: 'Lower Left',
    description:
      'Build rock-solid coding fundamentals across logic, loops, functions, collections, C memory, and object design.',
    palette: {
      primary: '#64F4C3',
      secondary: '#10B981',
      accent: '#F59E0B',
      deckTop: '#145C4F',
      deckMid: '#0D4039',
      cliffSide: '#1C353C',
      cliffDeep: '#0B1721',
      glow: 'rgba(100, 244, 195, 0.45)',
    },
    coords: { x: 400, y: 920 },
    characterAnchor: { x: 430, y: 905 },
  },
  {
    worldIndex: 1,
    name: 'DSA Mountains',
    subtitle: 'Crystal Algorithm Peaks',
    regionZone: 'Upper Left',
    description:
      'Scale snow-capped problem-solving ridges spanning arrays, hashing, sorting, linked lists, trees, graphs, and DP.',
    palette: {
      primary: '#7DD3FC',
      secondary: '#E2E8F0',
      accent: '#A78BFA',
      deckTop: '#244675',
      deckMid: '#192F54',
      cliffSide: '#233152',
      cliffDeep: '#101831',
      glow: 'rgba(125, 211, 252, 0.45)',
    },
    coords: { x: 430, y: 345 },
    characterAnchor: { x: 445, y: 365 },
  },
  {
    worldIndex: 2,
    name: 'Core Systems Kingdom',
    subtitle: 'Bronze Clockwork Citadel',
    regionZone: 'Centre Left',
    description:
      'Explore hardware architecture, operating systems, SQL engines, transactions, networks, and engineering workflows.',
    palette: {
      primary: '#FBBF24',
      secondary: '#D97706',
      accent: '#991B1B',
      deckTop: '#6A4223',
      deckMid: '#4A2C19',
      cliffSide: '#392728',
      cliffDeep: '#1D141B',
      glow: 'rgba(251, 191, 36, 0.42)',
    },
    coords: { x: 870, y: 670 },
    characterAnchor: { x: 870, y: 678 },
  },
  {
    worldIndex: 3,
    name: 'Software Builder City',
    subtitle: 'Electric Neon Metropolis',
    regionZone: 'Lower Right',
    description:
      'Ship accessible interfaces, responsive layouts, Git workflows, browser APIs, React apps, and full-stack storage.',
    palette: {
      primary: '#38BDF8',
      secondary: '#FB7185',
      accent: '#8B5CF6',
      deckTop: '#1F3A70',
      deckMid: '#162952',
      cliffSide: '#23244D',
      cliffDeep: '#10122B',
      glow: 'rgba(56, 189, 248, 0.45)',
    },
    coords: { x: 1550, y: 910 },
    characterAnchor: { x: 1515, y: 905 },
  },
  {
    worldIndex: 4,
    name: 'AI Dimension',
    subtitle: 'Cosmic Neural Expanse',
    regionZone: 'Upper Right',
    description:
      'Traverse linear algebra, probability, Python data tooling, classical ML, neural networks, and grounded AI agents.',
    palette: {
      primary: '#C084FC',
      secondary: '#22D3EE',
      accent: '#F472B6',
      deckTop: '#3E2375',
      deckMid: '#2A1854',
      cliffSide: '#26194A',
      cliffDeep: '#120C29',
      glow: 'rgba(192, 132, 252, 0.48)',
    },
    coords: { x: 1565, y: 345 },
    characterAnchor: { x: 1525, y: 365 },
  },
  {
    worldIndex: 5,
    name: 'Internship Citadel',
    subtitle: 'Golden Summit Fortress',
    regionZone: 'Top Centre',
    description:
      'Master Linux, Docker, CI/CD, defensive security, system design, interviews, and your career capstone defence.',
    palette: {
      primary: '#FBBF24',
      secondary: '#F8FAFC',
      accent: '#3B82F6',
      deckTop: '#2E417B',
      deckMid: '#1C2B57',
      cliffSide: '#242748',
      cliffDeep: '#0F1329',
      glow: 'rgba(251, 191, 36, 0.52)',
    },
    coords: { x: 1015, y: 245 },
    characterAnchor: { x: 1015, y: 270 },
  },
];

export const WORLD_CONNECTIONS: WorldConnection[] = [
  {
    from: 0,
    to: 1,
    requiredIds: ['P4'],
    label: 'Crystal Pass · P4',
    bridgeType: 'crystal',
    controlPoint: { x: 320, y: 630 },
  },
  {
    from: 0,
    to: 2,
    requiredIds: ['P2'],
    label: 'Stone Viaduct · P2',
    bridgeType: 'stone',
    controlPoint: { x: 645, y: 745 },
  },
  {
    from: 0,
    to: 3,
    requiredIds: ['P1'],
    label: 'Coastal Skyway · P1',
    bridgeType: 'neon',
    controlPoint: { x: 980, y: 1050 },
  },
  {
    from: 1,
    to: 5,
    requiredIds: [],
    label: 'Summit Causeway',
    bridgeType: 'golden',
    controlPoint: { x: 720, y: 215 },
  },
  {
    from: 2,
    to: 3,
    requiredIds: ['C4', 'C6'],
    label: 'Data Conduit · C4 / C6',
    bridgeType: 'viaduct',
    controlPoint: { x: 1235, y: 755 },
  },
  {
    from: 2,
    to: 4,
    requiredIds: ['P4', 'P5'],
    label: 'Neural Leyline · P4 / P5',
    bridgeType: 'portal',
    controlPoint: { x: 1210, y: 500 },
  },
  {
    from: 2,
    to: 5,
    requiredIds: ['C4', 'C6'],
    label: 'Royal Bridge · C4 / C6',
    bridgeType: 'golden',
    controlPoint: { x: 905, y: 440 },
  },
  {
    from: 3,
    to: 4,
    requiredIds: [],
    label: 'Skyline Portal',
    bridgeType: 'portal',
    controlPoint: { x: 1680, y: 630 },
  },
  {
    from: 3,
    to: 5,
    requiredIds: ['S4'],
    label: 'Harbour Bridge · S4',
    bridgeType: 'neon',
    controlPoint: { x: 1295, y: 550 },
  },
  {
    from: 4,
    to: 5,
    requiredIds: [],
    label: 'Cosmic Causeway',
    bridgeType: 'golden',
    controlPoint: { x: 1300, y: 220 },
  },
];

export const LEVEL_LANDMARKS: Record<string, LevelLandmarkMeta> = {
  // World 0: Programming Forest (1280 x 720)
  P1: { levelId: 'P1', worldIndex: 0, landmarkName: 'Forest Entrance', motif: 'cabin', coords: { x: 130, y: 390 } },
  P2: { levelId: 'P2', worldIndex: 0, landmarkName: 'Forked Path', motif: 'fork', coords: { x: 300, y: 380 } },
  P3: { levelId: 'P3', worldIndex: 0, landmarkName: 'Circular Grove', motif: 'grove', coords: { x: 470, y: 375 } },
  P4: { levelId: 'P4', worldIndex: 0, landmarkName: 'Function Lodge', motif: 'lodge', coords: { x: 645, y: 365 } },
  P5: { levelId: 'P5', worldIndex: 0, landmarkName: 'Archive Tree', motif: 'tree', coords: { x: 870, y: 175 } },
  P6: { levelId: 'P6', worldIndex: 0, landmarkName: 'Sensor Workshop', motif: 'workshop', coords: { x: 880, y: 365 } },
  P7: { levelId: 'P7', worldIndex: 0, landmarkName: 'Library Hollow', motif: 'library', coords: { x: 855, y: 545 } },
  P8: { levelId: 'P8', worldIndex: 0, landmarkName: 'Supply Outpost', motif: 'outpost', coords: { x: 1110, y: 455 } },
  P9: { levelId: 'P9', worldIndex: 0, landmarkName: 'Registrar Tower', motif: 'tower', coords: { x: 1125, y: 605 } },

  // World 1: DSA Mountains
  D1: { levelId: 'D1', worldIndex: 1, landmarkName: 'Indexed Terrace', motif: 'array', coords: { x: 145, y: 395 } },
  D2: { levelId: 'D2', worldIndex: 1, landmarkName: 'Hash Crystal Cave', motif: 'cavern', coords: { x: 420, y: 150 } },
  D3: { levelId: 'D3', worldIndex: 1, landmarkName: 'Binary Stairway', motif: 'stair', coords: { x: 425, y: 305 } },
  D4: { levelId: 'D4', worldIndex: 1, landmarkName: 'Linked Bridge', motif: 'chain', coords: { x: 425, y: 460 } },
  D5: { levelId: 'D5', worldIndex: 1, landmarkName: 'Dual Gate Bastion', motif: 'bastion', coords: { x: 430, y: 595 } },
  D8: { levelId: 'D8', worldIndex: 1, landmarkName: 'Memoisation Sanctum', motif: 'sanctum', coords: { x: 850, y: 210 } },
  D6: { levelId: 'D6', worldIndex: 1, landmarkName: 'Branching Spirit Tree', motif: 'branch_tree', coords: { x: 825, y: 465 } },
  D7: { levelId: 'D7', worldIndex: 1, landmarkName: 'Graph Constellation', motif: 'constellation', coords: { x: 1110, y: 560 } },

  // World 2: Core Systems Kingdom
  C1: { levelId: 'C1', worldIndex: 2, landmarkName: 'Brass Logic Keep', motif: 'keep', coords: { x: 185, y: 180 } },
  C2: { levelId: 'C2', worldIndex: 2, landmarkName: 'Clockwork Scheduler', motif: 'clock_tower', coords: { x: 525, y: 180 } },
  C3: { levelId: 'C3', worldIndex: 2, landmarkName: 'Archive Schema Vault', motif: 'vault', coords: { x: 185, y: 375 } },
  C4: { levelId: 'C4', worldIndex: 2, landmarkName: 'Query Conduit Hall', motif: 'conduit', coords: { x: 525, y: 375 } },
  C5: { levelId: 'C5', worldIndex: 2, landmarkName: 'Transaction Lock Chamber', motif: 'lock_chamber', coords: { x: 880, y: 375 } },
  C6: { levelId: 'C6', worldIndex: 2, landmarkName: 'Packet Relay Viaduct', motif: 'bridge', coords: { x: 205, y: 575 } },
  C7: { levelId: 'C7', worldIndex: 2, landmarkName: 'Engineering Guild Hall', motif: 'guild', coords: { x: 1095, y: 245 } },

  // World 3: Software Builder City
  S1: { levelId: 'S1', worldIndex: 3, landmarkName: 'Semantic Plaza', motif: 'plaza', coords: { x: 155, y: 240 } },
  S2: { levelId: 'S2', worldIndex: 3, landmarkName: 'Responsive Grid Tower', motif: 'grid_tower', coords: { x: 435, y: 155 } },
  S3: { levelId: 'S3', worldIndex: 3, landmarkName: 'Interaction Pulse Lab', motif: 'lab', coords: { x: 435, y: 345 } },
  S4: { levelId: 'S4', worldIndex: 3, landmarkName: 'Git Collaboration Spire', motif: 'spire', coords: { x: 185, y: 555 } },
  S6: { levelId: 'S6', worldIndex: 3, landmarkName: 'React Component Studio', motif: 'studio', coords: { x: 785, y: 185 } },
  S5: { levelId: 'S5', worldIndex: 3, landmarkName: 'Browser API Gateway', motif: 'gateway', coords: { x: 785, y: 380 } },
  S7: { levelId: 'S7', worldIndex: 3, landmarkName: 'Backend Storage Core', motif: 'core', coords: { x: 785, y: 565 } },
  S8: { levelId: 'S8', worldIndex: 3, landmarkName: 'Release Skyport', motif: 'skyport', coords: { x: 1110, y: 370 } },

  // World 4: AI Dimension
  A1: { levelId: 'A1', worldIndex: 4, landmarkName: 'Vector Observatory', motif: 'observatory', coords: { x: 165, y: 170 } },
  A2: { levelId: 'A2', worldIndex: 4, landmarkName: 'Statistics Laboratory', motif: 'lab', coords: { x: 165, y: 365 } },
  A3: { levelId: 'A3', worldIndex: 4, landmarkName: 'Data Processing Centre', motif: 'core', coords: { x: 165, y: 565 } },
  A4: { levelId: 'A4', worldIndex: 4, landmarkName: 'Model Training Chamber', motif: 'sanctum', coords: { x: 495, y: 305 } },
  A5: { levelId: 'A5', worldIndex: 4, landmarkName: 'Evaluation Prism', motif: 'prism', coords: { x: 800, y: 225 } },
  A6: { levelId: 'A6', worldIndex: 4, landmarkName: 'Neural Network Core', motif: 'neural_core', coords: { x: 1110, y: 225 } },
  A7: { levelId: 'A7', worldIndex: 4, landmarkName: 'Generative AI Portal', motif: 'portal', coords: { x: 790, y: 525 } },
  A8: { levelId: 'A8', worldIndex: 4, landmarkName: 'Grounded Agent Nexus', motif: 'nexus', coords: { x: 1110, y: 525 } },

  // World 5: Internship Citadel
  I1: { levelId: 'I1', worldIndex: 5, landmarkName: 'Linux Bastion', motif: 'citadel_gate', coords: { x: 165, y: 175 } },
  I2: { levelId: 'I2', worldIndex: 5, landmarkName: 'Cloud & Docker Dock', motif: 'dock', coords: { x: 475, y: 175 } },
  I3: { levelId: 'I3', worldIndex: 5, landmarkName: 'CI/CD Pipeline Spire', motif: 'spire', coords: { x: 795, y: 175 } },
  I4: { levelId: 'I4', worldIndex: 5, landmarkName: 'Sentinel Watchtower', motif: 'watchtower', coords: { x: 165, y: 375 } },
  I5: { levelId: 'I5', worldIndex: 5, landmarkName: 'System Design Rotunda', motif: 'rotunda', coords: { x: 475, y: 375 } },
  I6: { levelId: 'I6', worldIndex: 5, landmarkName: 'Portfolio Gallery', motif: 'gallery', coords: { x: 165, y: 565 } },
  I7: { levelId: 'I7', worldIndex: 5, landmarkName: 'Interview Chambers', motif: 'chambers', coords: { x: 475, y: 565 } },
  I8: { levelId: 'I8', worldIndex: 5, landmarkName: 'Golden Capstone Arena', motif: 'arena', coords: { x: 1090, y: 375 } },
};

/** Samples points along a quadratic Bezier curve so travel hugs rendered pathways */
export function sampleQuadraticCurve(
  from: MapPoint,
  control: MapPoint,
  to: MapPoint,
  steps = 28
): MapPoint[] {
  const pts: MapPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    pts.push({
      x: inv * inv * from.x + 2 * inv * t * control.x + t * t * to.x,
      y: inv * inv * from.y + 2 * inv * t * control.y + t * t * to.y,
    });
  }
  return pts;
}

/** Samples points along a cubic Bezier curve for regional branching paths */
export function sampleCubicCurve(
  from: MapPoint,
  c1: MapPoint,
  c2: MapPoint,
  to: MapPoint,
  steps = 24
): MapPoint[] {
  const pts: MapPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    pts.push({
      x:
        inv * inv * inv * from.x +
        3 * inv * inv * t * c1.x +
        3 * inv * t * t * c2.x +
        t * t * t * to.x,
      y:
        inv * inv * inv * from.y +
        3 * inv * inv * t * c1.y +
        3 * inv * t * t * c2.y +
        t * t * t * to.y,
    });
  }
  return pts;
}

/**
 * Finds the shortest bridge-connected path across the 6-world graph
 * so the character always travels strictly along illustrated world bridges.
 */
export function findWorldTravelPolyline(
  fromWorldIndex: number,
  toWorldIndex: number
): MapPoint[] {
  const start = WORLD_THEMES[fromWorldIndex]?.characterAnchor ?? WORLD_THEMES[0].characterAnchor;
  const end = WORLD_THEMES[toWorldIndex]?.characterAnchor ?? WORLD_THEMES[0].characterAnchor;
  if (fromWorldIndex === toWorldIndex) return [start];

  // BFS over undirected world connections
  const queue: number[][] = [[fromWorldIndex]];
  const visited = new Set<number>([fromWorldIndex]);
  let bestChain: number[] = [fromWorldIndex, toWorldIndex];

  while (queue.length > 0) {
    const chain = queue.shift()!;
    const tail = chain[chain.length - 1];
    if (tail === toWorldIndex) {
      bestChain = chain;
      break;
    }

    for (const conn of WORLD_CONNECTIONS) {
      const neighbor = conn.from === tail ? conn.to : conn.to === tail ? conn.from : -1;
      if (neighbor >= 0 && !visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...chain, neighbor]);
      }
    }
  }

  const polyline: MapPoint[] = [];
  for (let i = 0; i < bestChain.length - 1; i++) {
    const a = bestChain[i];
    const b = bestChain[i + 1];
    const fromPt = WORLD_THEMES[a].characterAnchor;
    const toPt = WORLD_THEMES[b].characterAnchor;
    const conn = WORLD_CONNECTIONS.find(
      (c) => (c.from === a && c.to === b) || (c.from === b && c.to === a)
    );
    const ctrl = conn?.controlPoint ?? {
      x: (fromPt.x + toPt.x) / 2,
      y: (fromPt.y + toPt.y) / 2 - 48,
    };
    const seg = sampleQuadraticCurve(fromPt, ctrl, toPt, 24);
    polyline.push(...(i === 0 ? seg : seg.slice(1)));
  }

  return polyline.length > 0 ? polyline : [start, end];
}

/**
 * Finds a path along regional prerequisite trails inside a world so characters
 * follow winding pathways rather than flying over mountains/trees.
 */
export function findRegionalTravelPolyline(
  worldIndex: number,
  fromLevelId: string,
  toLevelId: string
): MapPoint[] {
  const levelIds = worlds[worldIndex]?.levelIds ?? [];
  const fromMeta = LEVEL_LANDMARKS[fromLevelId];
  const toMeta = LEVEL_LANDMARKS[toLevelId];
  if (!fromMeta || !toMeta) return [];
  if (fromLevelId === toLevelId) return [fromMeta.coords];

  // Build undirected adjacency from prerequisite connections within the world
  const adj = new Map<string, string[]>();
  for (const id of levelIds) adj.set(id, []);
  for (const id of levelIds) {
    const reqs = levelsById[id]?.requires ?? [];
    for (const r of reqs) {
      if (levelIds.includes(r)) {
        adj.get(id)?.push(r);
        adj.get(r)?.push(id);
      }
    }
  }

  const queue: string[][] = [[fromLevelId]];
  const visited = new Set<string>([fromLevelId]);
  let bestChain: string[] | null = null;

  while (queue.length > 0) {
    const chain = queue.shift()!;
    const tail = chain[chain.length - 1];
    if (tail === toLevelId) {
      bestChain = chain;
      break;
    }
    for (const next of adj.get(tail) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...chain, next]);
      }
    }
  }

  // Fallback gentle curved bridge if disconnected sub-branches inside a world
  if (!bestChain) {
    const midX = (fromMeta.coords.x + toMeta.coords.x) / 2;
    const midY = (fromMeta.coords.y + toMeta.coords.y) / 2 - 42;
    return sampleQuadraticCurve(fromMeta.coords, { x: midX, y: midY }, toMeta.coords, 24);
  }

  const polyline: MapPoint[] = [];
  for (let i = 0; i < bestChain.length - 1; i++) {
    const p1 = LEVEL_LANDMARKS[bestChain[i]].coords;
    const p2 = LEVEL_LANDMARKS[bestChain[i + 1]].coords;
    const midX = (p1.x + p2.x) / 2;
    const seg = sampleCubicCurve(p1, { x: midX, y: p1.y }, { x: midX, y: p2.y }, p2, 18);
    polyline.push(...(i === 0 ? seg : seg.slice(1)));
  }
  return polyline;
}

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
  isOptionalForCareer: boolean;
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
    for (const topic of (lvl.topics ?? '').split(',').map((t) => t.trim()).filter(Boolean)) {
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

  const entryLevels = levelIds.filter((id) => {
    const reqs = levelsById[id]?.requires ?? [];
    return reqs.every((r) => !levelIds.includes(r));
  });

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
    isOptionalForCareer: onRouteCount === 0 && state !== 'locked',
    skillsTaught: [...skillSet],
    eligibleLevelIds,
    missingPrerequisites: [...missingSet],
    recommendedQuestId,
  };
}

export function getActivePlayerWorldIndex(user: UserProfile): number {
  const savedIdx = user.mapState?.currentWorldIndex;
  const savedLvl = user.mapState?.lastValidLocation ?? user.last;
  const lastWorld = worlds.findIndex((w) => w.levelIds.includes(savedLvl));
  const snapshots = worlds.map((_, idx) => getWorldSnapshot(idx, user));

  if (
    typeof savedIdx === 'number' &&
    savedIdx >= 0 &&
    savedIdx < worlds.length &&
    snapshots[savedIdx]?.state !== 'locked'
  ) {
    return savedIdx;
  }

  if (lastWorld >= 0 && snapshots[lastWorld]?.state !== 'locked') {
    return lastWorld;
  }

  const inProgress = snapshots.find((s) => s.state === 'in_progress');
  if (inProgress) return inProgress.worldIndex;

  const available = snapshots.find((s) => s.state === 'available');
  return available ? available.worldIndex : 0;
}

export function getRecommendedWorldIndex(user: UserProfile): number {
  const nextQuestId = getNextEligibleQuest(user);
  const wIdx = getWorldIndexForLevel(nextQuestId);
  return wIdx >= 0 ? wIdx : 0;
}

export function getContextualNovaMessage(
  user: UserProfile,
  inspectedWorldIndex: number,
  inspectedLevelId?: string
): { headline: string; body: string; tone: 'mint' | 'gold' | 'cyan' } {
  const nextId = getNextEligibleQuest(user);
  const nextLvl = levelsById[nextId];
  const worldSnap = getWorldSnapshot(inspectedWorldIndex, user);
  const worldTheme = WORLD_THEMES[inspectedWorldIndex] ?? WORLD_THEMES[0];

  if (inspectedLevelId && levelsById[inspectedLevelId]) {
    const lvl = levelsById[inspectedLevelId];
    const missing = getMissingPrerequisites(inspectedLevelId, user);
    if (missing.length > 0) {
      const firstReq = levelsById[missing[0]];
      return {
        headline: 'Prerequisite Required',
        body: `Complete ${firstReq ? `${firstReq.id} (${firstReq.title})` : missing[0]} to unlock verified progression in ${lvl.title}.`,
        tone: 'gold',
      };
    }
    if (isLevelCompleted(inspectedLevelId, user)) {
      return {
        headline: 'Quest Verified',
        body: `${lvl.title} is verified complete. Your next recommended quest is ${nextId}: ${nextLvl?.title ?? 'continue forward'}.`,
        tone: 'mint',
      };
    }
    return {
      headline: inspectedLevelId === nextId ? 'Recommended Destination' : 'Ready to Explore',
      body:
        inspectedLevelId === nextId
          ? `Your next recommended quest (${lvl.id}: ${lvl.title}) is illuminated and ready.`
          : `${lvl.id}: ${lvl.title} is open for exploration on your ${user.role} journey.`,
      tone: 'cyan',
    };
  }

  if (worldSnap.state === 'locked' && worldSnap.missingPrerequisites.length > 0) {
    const firstReq = levelsById[worldSnap.missingPrerequisites[0]];
    return {
      headline: `${worldTheme.name} Locked`,
      body: `Complete ${firstReq ? `${firstReq.id} (${firstReq.title})` : worldSnap.missingPrerequisites[0]} to unlock verified quests here.`,
      tone: 'gold',
    };
  }

  if (worldSnap.state === 'completed') {
    return {
      headline: `${worldTheme.name} Mastered`,
      body: `All ${worldSnap.totalLevels} quests verified! Follow the golden trail toward ${nextId}: ${nextLvl?.title ?? 'the next realm'}.`,
      tone: 'mint',
    };
  }

  if (worldSnap.isOptionalForCareer) {
    return {
      headline: 'Optional Exploration World',
      body: `This world is optional for your chosen ${user.role} career path, yet fully open for extra XP and breadth.`,
      tone: 'cyan',
    };
  }

  return {
    headline: 'NOVA Guidance',
    body: nextLvl
      ? `Your next recommended quest is ${nextLvl.id}: ${nextLvl.title} in ${nextLvl.world}.`
      : 'Your next recommended quest is ready.',
    tone: 'mint',
  };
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
