import rawCurriculum from './curriculum.json';
import type {
  AchievementDef,
  CurriculumData,
  Level,
  RouteInfo,
  UserProfile,
} from '../types/curriculum';

const data = rawCurriculum as CurriculumData;

export const curriculum: CurriculumData = data;
export const worlds = data.worlds ?? [];
export const roles = Object.keys(data.routes ?? {});
export const levels = data.levels ?? [];
export const levelsById: Record<string, Level> = Object.fromEntries(
  levels.map((level) => [level.id, level])
);

export function validateCurriculum(): string[] {
  const errors: string[] = [];

  if (worlds.length !== 6) {
    errors.push(`Expected 6 worlds, found ${worlds.length}.`);
  }

  const uniqueIds = new Set(levels.map((l) => l.id));
  if (levels.length !== 48 || uniqueIds.size !== 48) {
    errors.push(`Expected 48 unique levels, found ${levels.length} (${uniqueIds.size} unique).`);
  }

  const totalQuiz = levels.reduce((sum, l) => sum + (l.quiz?.length ?? 0), 0);
  if (totalQuiz !== 240) {
    errors.push(`Expected 240 MCQs, found ${totalQuiz}.`);
  }

  const totalPractice = levels.reduce((sum, l) => sum + (l.practice?.length ?? 0), 0);
  if (totalPractice !== 144) {
    errors.push(`Expected 144 practical exercises, found ${totalPractice}.`);
  }

  const totalBosses = levels.filter((l) => l.boss && l.boss.name).length;
  if (totalBosses !== 48) {
    errors.push(`Expected 48 boss battles, found ${totalBosses}.`);
  }

  if (roles.length !== 6) {
    errors.push(`Expected 6 career routes, found ${roles.length}.`);
  }

  const totalXp = levels.reduce((sum, l) => sum + (l.xp ?? 0), 0);
  if (totalXp !== 7300) {
    errors.push(`Expected 7,300 available XP, found ${totalXp}.`);
  }

  for (const role of roles) {
    const seq = data.routes[role].sequence;
    const seen = new Set<string>();
    for (const levelId of seq) {
      const level = levelsById[levelId];
      if (!level) {
        errors.push(`Route "${role}" references unknown level "${levelId}".`);
        continue;
      }
      for (const req of level.requires) {
        if (!seen.has(req)) {
          errors.push(`Route "${role}" has "${levelId}" before prerequisite "${req}".`);
        }
      }
      seen.add(levelId);
    }
  }

  return errors;
}

export const curriculumErrors = validateCurriculum();

export function getRoute(role: string): RouteInfo {
  return data.routes[role] ?? data.routes[roles[0]];
}

export function getWorldIndexForLevel(levelId: string): number {
  return worlds.findIndex((w) => w.levelIds.includes(levelId));
}

export function hasPassedQuiz(levelId: string, user: Pick<UserProfile, 'scores'>): boolean {
  return (user.scores[levelId] ?? 0) >= 4;
}

export function hasCompletedPractice(
  levelId: string,
  user: Pick<UserProfile, 'practiceDone'>
): boolean {
  return (user.practiceDone[levelId]?.length ?? 0) >= 2;
}

export function isLevelCompleted(
  id: string,
  user: Pick<UserProfile, 'demo' | 'scores' | 'practiceDone' | 'bossCleared'>
): boolean {
  if (id === 'P1' && user.demo) return true;
  return (
    hasPassedQuiz(id, user) &&
    hasCompletedPractice(id, user) &&
    Boolean(user.bossCleared[id])
  );
}

export function getMissingPrerequisites(
  id: string,
  user: Pick<UserProfile, 'role' | 'demo' | 'scores' | 'practiceDone' | 'bossCleared'>
): string[] {
  const level = levelsById[id];
  if (!level) return [];
  const required = id === 'I8' ? getRoute(user.role).sequence.slice(0, -1) : level.requires;
  return required.filter((reqId) => !isLevelCompleted(reqId, user));
}

export function getPassedQuizCount(scores: Record<string, number>): number {
  return Object.values(scores).filter((score) => score >= 4).length;
}

export function getTotalAvailableXp(): number {
  return levels.reduce((sum, l) => sum + l.xp, 0);
}

export function getEarnedXp(
  user: Pick<UserProfile, 'demo' | 'scores' | 'practiceDone' | 'bossCleared'>
): number {
  let xp = 0;
  for (const level of levels) {
    if (isLevelCompleted(level.id, user)) {
      xp += level.xp;
    }
  }
  return xp;
}

export const PLAYER_RANKS = [
  { level: 1, title: 'Novice Explorer', minXp: 0, maxXp: 449 },
  { level: 2, title: 'Apprentice', minXp: 450, maxXp: 1199 },
  { level: 3, title: 'Skill Seeker', minXp: 1200, maxXp: 2399 },
  { level: 4, title: 'Technical Adventurer', minXp: 2400, maxXp: 3599 },
  { level: 5, title: 'Quest Master', minXp: 3600, maxXp: 4799 },
  { level: 6, title: 'Elite Builder', minXp: 4800, maxXp: 5999 },
  { level: 7, title: 'Skill Champion', minXp: 6000, maxXp: 7299 },
  { level: 8, title: 'Second Bell Legend', minXp: 7300, maxXp: 7300 },
] as const;

export function getPlayerRank(xp: number): {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
  nextTitle: string | null;
  progressPct: number;
} {
  let idx = 0;
  for (let i = PLAYER_RANKS.length - 1; i >= 0; i--) {
    if (xp >= PLAYER_RANKS[i].minXp) {
      idx = i;
      break;
    }
  }
  const current = PLAYER_RANKS[idx];
  const next = PLAYER_RANKS[idx + 1] ?? null;
  const nextXp = next ? next.minXp : current.maxXp;
  const span = next ? next.minXp - current.minXp : 1;
  const progressPct = next
    ? Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)))
    : 100;

  return {
    level: current.level,
    title: current.title,
    minXp: current.minXp,
    nextXp,
    nextTitle: next ? next.title : null,
    progressPct,
  };
}

export function getNextEligibleQuest(
  user: Pick<UserProfile, 'role' | 'demo' | 'scores' | 'practiceDone' | 'bossCleared'>
): string {
  const routeSeq = getRoute(user.role).sequence;
  const candidate = routeSeq.find(
    (id) => !isLevelCompleted(id, user) && getMissingPrerequisites(id, user).length === 0
  );
  return candidate ?? routeSeq[0] ?? 'P1';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-awakening',
    title: 'Character Forged',
    description: 'Create your Second Bell explorer profile and select a career route.',
    category: 'First Steps',
    rarity: 'Common',
    xpBonusLabel: 'Starter Crest',
    unlockCondition: 'Complete Step 5 of Character Studio.',
    associatedSkill: 'Identity & Goals',
    cosmeticReward: 'Adventurer Cap',
    isUnlocked: (u) => u.created,
  },
  {
    id: 'diagnostic-pioneer',
    title: 'Diagnostic Pioneer',
    description: 'Complete a technical diagnostic assessment to discover your starting point.',
    category: 'Career Preparation',
    rarity: 'Common',
    xpBonusLabel: 'Route Unlocked',
    unlockCondition: 'Submit at least 1 career diagnostic attempt.',
    associatedSkill: 'Self-Assessment',
    cosmeticReward: 'Explorer Compass',
    isUnlocked: (u) => (u.diagnosticHistory?.length ?? 0) > 0,
  },
  {
    id: 'first-bell',
    title: 'First Bell',
    description: 'Complete your first verified learning level across any world.',
    category: 'First Steps',
    rarity: 'Common',
    xpBonusLabel: '150+ Verified XP',
    unlockCondition: 'Clear quiz, practical tasks, and boss in 1 level.',
    associatedSkill: 'Foundations',
    cosmeticReward: 'Bronze Bell Pin',
    isUnlocked: (u) => levels.some((l) => isLevelCompleted(l.id, u)),
  },
  {
    id: 'loop-legend',
    title: 'Loop Legend',
    description: 'Complete P3 (Loops) with verified quiz, practice, and Tally keeper boss.',
    category: 'Programming',
    rarity: 'Uncommon',
    xpBonusLabel: 'P3 Verified',
    unlockCondition: 'Verify level P3 in Programming Forest.',
    associatedSkill: 'Control Flow & Loops',
    cosmeticReward: 'Emerald Scarf',
    isUnlocked: (u) => isLevelCompleted('P3', u),
  },
  {
    id: 'python-pathfinder',
    title: 'Python Pathfinder',
    description: 'Complete P5 (Python collections) and defeat Archive owl.',
    category: 'Programming',
    rarity: 'Uncommon',
    xpBonusLabel: 'P5 Verified',
    unlockCondition: 'Verify level P5 in Programming Forest.',
    associatedSkill: 'Data Collections & Dictionaries',
    cosmeticReward: 'Serpent Pendant',
    isUnlocked: (u) => isLevelCompleted('P5', u),
  },
  {
    id: 'array-master',
    title: 'Array Master',
    description: 'Complete D1 (The Array Guardian) to unlock the official D1 badge.',
    category: 'Data Structures',
    rarity: 'Uncommon',
    xpBonusLabel: 'Curriculum Badge (D1)',
    unlockCondition: 'Verify level D1 in DSA Mountains.',
    associatedSkill: 'Array Algorithms & Complexity',
    cosmeticReward: 'Crystal Gauntlet',
    isUnlocked: (u) => isLevelCompleted('D1', u),
  },
  {
    id: 'logic-architect',
    title: 'Logic Architect',
    description: 'Complete D8 (Dynamic programming) atop DSA Mountains.',
    category: 'Data Structures',
    rarity: 'Rare',
    xpBonusLabel: 'D8 Verified',
    unlockCondition: 'Verify level D8 in DSA Mountains.',
    associatedSkill: 'Dynamic Programming & Memoization',
    cosmeticReward: 'Obsidian Mantle',
    isUnlocked: (u) => isLevelCompleted('D8', u),
  },
  {
    id: 'systems-scholar',
    title: 'Systems Scholar',
    description: 'Complete all seven Core Systems Kingdom levels (C1–C7).',
    category: 'Core Systems',
    rarity: 'Rare',
    xpBonusLabel: '7/7 Systems',
    unlockCondition: 'Verify all levels C1 through C7.',
    associatedSkill: 'Computer Architecture & OS',
    cosmeticReward: 'Cogwheel Crest',
    isUnlocked: (u) =>
      ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7'].every((id) =>
        isLevelCompleted(id, u)
      ),
  },
  {
    id: 'web-architect',
    title: 'Web Architect',
    description: 'Complete S8 (Release a web app) in Software Builder City.',
    category: 'Development',
    rarity: 'Rare',
    xpBonusLabel: 'S8 Verified',
    unlockCondition: 'Verify level S8 in Software Builder City.',
    associatedSkill: 'Full-Stack Web Deployment',
    cosmeticReward: 'Cyber Visor',
    isUnlocked: (u) => isLevelCompleted('S8', u),
  },
  {
    id: 'neural-navigator',
    title: 'Neural Navigator',
    description: 'Complete A6 (Deep learning) inside the AI Dimension.',
    category: 'Artificial Intelligence',
    rarity: 'Rare',
    xpBonusLabel: 'A6 Verified',
    unlockCondition: 'Verify level A6 in AI Dimension.',
    associatedSkill: 'Neural Networks & Backprop',
    cosmeticReward: 'Holographic Crown',
    isUnlocked: (u) => isLevelCompleted('A6', u),
  },
  {
    id: 'consistency-champion',
    title: 'Focus & Flow',
    description: 'Pass 5 or more conceptual knowledge quizzes across any worlds.',
    category: 'Consistency',
    rarity: 'Uncommon',
    xpBonusLabel: '5 Quizzes Passed',
    unlockCondition: 'Score 4/5 or higher on 5 distinct levels.',
    associatedSkill: 'Self-Directed Study',
    cosmeticReward: 'Chrono Ring',
    isUnlocked: (u) => Object.values(u.scores).filter((s) => s >= 4).length >= 5,
  },
  {
    id: 'project-builder',
    title: 'Project Builder',
    description: 'Draft and save structured capstone evidence in the Project Arena.',
    category: 'Projects',
    rarity: 'Rare',
    xpBonusLabel: 'Capstone Evidence',
    unlockCondition: 'Save structured technical documentation in Project Arena.',
    associatedSkill: 'Technical Documentation & Architecture',
    cosmeticReward: 'Artisan Toolkit',
    isUnlocked: (u) =>
      Object.values(u.projectDrafts).some(
        (d) => Boolean(d?.summary?.trim()) && Boolean(d?.contribution?.trim())
      ) || Object.values(u.projectWorkspaces ?? {}).some((w) => Boolean(w?.repoUrl?.trim())),
  },
  {
    id: 'citadel-champion',
    title: 'Citadel Champion',
    description: 'Complete the final Capstone level I8 (250 XP) in Internship Citadel.',
    category: 'Mastery',
    rarity: 'Epic',
    xpBonusLabel: 'I8 · 250 XP',
    unlockCondition: 'Verify level I8 culminating challenge.',
    associatedSkill: 'Production Engineering & Capstone',
    cosmeticReward: 'Citadel Banner',
    isUnlocked: (u) => isLevelCompleted('I8', u),
  },
  {
    id: 'second-bell-legend',
    title: 'Second Bell Legend',
    description: 'Verify all 48 Track B levels across all six worlds (7,300 XP).',
    category: 'Mastery',
    rarity: 'Legendary',
    xpBonusLabel: '7,300 / 7,300 XP',
    unlockCondition: 'Complete every quest, coding arena, and boss across 6 worlds.',
    associatedSkill: 'Holistic Computing Competence',
    cosmeticReward: 'Legendary Aurora Halo',
    isUnlocked: (u) => levels.every((l) => isLevelCompleted(l.id, u)),
  },
];
