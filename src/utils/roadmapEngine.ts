import { getRoleBlueprint } from '../data/diagnosticBank';
import {
  getMissingPrerequisites,
  getRoute,
  getWorldIndexForLevel,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
  worlds,
} from '../data/loadCurriculum';
import type {
  Level,
  RoadmapConfig,
  SkillEvaluationRecord,
  SkillGapCategory,
  SkillGapItem,
  UserProfile,
} from '../types/curriculum';
import {
  computeRoleCoveragePercentage,
  detectSkillGaps,
  evaluateRoleSkills,
} from './skillEvaluation';

export type RoadmapQuestStatus = 'completed' | 'current' | 'upcoming' | 'locked';

export interface RoadmapQuestNode {
  order: number;
  level: Level;
  worldIndex: number;
  worldName: string;
  skillCovered: string;
  gapCategory: SkillGapCategory | 'Completed';
  whyItMatters: string;
  whyRecommended: string;
  status: RoadmapQuestStatus;
  quizBestScore: number | null;
  quizPassed: boolean;
  practiceCount: number;
  practicePassed: boolean;
  bossCleared: boolean;
  progressPct: number;
  defaultEstimatedHours: number;
  estimatedTotalHours: number;
  estimatedRemainingHours: number;
  hasCustomHours: boolean;
  prerequisites: string[];
  unmetPrerequisites: string[];
  transitivePrerequisites: string[];
  unlocksNext: string[];
  priorityScore: number;
  isCapstone: boolean;
}

export interface RoadmapOptionalNode {
  level: Level;
  worldIndex: number;
  worldName: string;
  whyRecommended: string;
  prerequisites: string[];
  unmetPrerequisites: string[];
  completed: boolean;
  estimatedHours: number;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  achieved: boolean;
  progressText: string;
  relatedLevelIds: string[];
  afterOrder: number;
}

export interface WeeklyScheduleWeek {
  weekNumber: number;
  label: string;
  quests: RoadmapQuestNode[];
  allocatedHours: number;
  capacityHours: number;
}

export interface RoadmapScheduleSummary {
  weeklyHours: number;
  targetWeeks: number;
  targetCapacityHours: number;
  totalEstimatedRemainingHours: number;
  weeksNeeded: number;
  isRealistic: boolean;
  realismExplanation: string;
  suggestedPracticalSchedule: string;
  weeks: WeeklyScheduleWeek[];
}

export interface CareerRoadmapPlan {
  role: string;
  roleDisplayName: string;
  capstoneProject: string;
  capstoneChecks: string[];
  capstoneEvidence: string;
  hasCycle: boolean;
  nodes: RoadmapQuestNode[];
  completedNodes: RoadmapQuestNode[];
  remainingNodes: RoadmapQuestNode[];
  optionalAdvancedNodes: RoadmapOptionalNode[];
  currentRecommendedQuest: RoadmapQuestNode | null;
  milestones: RoadmapMilestone[];
  nextMilestone: RoadmapMilestone | null;
  schedule: RoadmapScheduleSummary;
  summary: {
    requiredCount: number;
    completedCount: number;
    remainingCount: number;
    completionPct: number;
    verifiedXpInRoute: number;
    totalRouteXp: number;
    remainingGapCount: number;
    coveragePct: number;
    estimatedRemainingHours: number;
    pathCompleted: boolean;
    capstoneDraftSaved: boolean;
    verifiedPracticalsInRoute: number;
    verifiedBossesInRoute: number;
    demonstratedSkills: string[];
  };
}

const OPTIONAL_ADVANCED_BY_ROLE: Record<string, { id: string; reason: string }[]> = {
  'Web developer': [
    { id: 'C5', reason: 'Deepens database transaction safety and concurrency beyond basic SQL.' },
    { id: 'D2', reason: 'Strengthens string parsing and hash lookup efficiency for backend services.' },
    { id: 'I5', reason: 'Prepares you for scalable caching, queues, and architectural trade-offs.' },
    { id: 'I4', reason: 'Adds defensive web access control and log auditing practices.' },
  ],
  'AI/ML engineer': [
    { id: 'A6', reason: 'Extends classical ML into neural networks, activations, and backprop intuitions.' },
    { id: 'A7', reason: 'Introduces generative model prompting, structured outputs, and failure modes.' },
    { id: 'A8', reason: 'Connects embeddings, retrieval grounding, and verifiable AI workflows.' },
    { id: 'C4', reason: 'Helps query and aggregate structured training datasets with SQL.' },
    { id: 'I5', reason: 'Explains latency, caching, and reliability for serving model APIs.' },
  ],
  'Embedded developer': [
    { id: 'C2', reason: 'Deepens understanding of scheduling, interrupts, and OS concurrency.' },
    { id: 'P8', reason: 'Extends C foundations into C++ tooling and memory-safe abstractions.' },
    { id: 'D5', reason: 'Covers ring buffers, stacks, and FIFO queues common in firmware telemetry.' },
    { id: 'I1', reason: 'Builds Linux CLI fluency for embedded build toolchains and log inspection.' },
  ],
  'Cloud engineer': [
    { id: 'C4', reason: 'Covers relational database querying when troubleshooting stateful backends.' },
    { id: 'C5', reason: 'Explains isolation levels and transaction guarantees in cloud storage.' },
    { id: 'I4', reason: 'Strengthens least-privilege IAM, log auditing, and secret hygiene.' },
    { id: 'I5', reason: 'Covers load balancing, replication, and system design capacity trade-offs.' },
  ],
  'Software developer': [
    { id: 'D2', reason: 'Strengthens hash maps and string processing used heavily in coding interviews.' },
    { id: 'D4', reason: 'Covers pointer traversal and linked structures for memory reasoning.' },
    { id: 'D6', reason: 'Introduces hierarchical trees, traversals, and balanced search.' },
    { id: 'D7', reason: 'Builds BFS/DFS graph traversal intuition for dependency and network problems.' },
    { id: 'D8', reason: 'Develops memoisation and dynamic programming optimisation skills.' },
    { id: 'I5', reason: 'Rounds out internship readiness with scalable system design trade-offs.' },
  ],
  'Defensive security analyst': [
    { id: 'C4', reason: 'Teaches safe parameterised SQL auditing to spot injection vulnerabilities.' },
    { id: 'I2', reason: 'Covers container isolation, port exposure, and cloud configuration security.' },
    { id: 'I5', reason: 'Helps evaluate rate limiting, logging, and availability in larger architectures.' },
    { id: 'D2', reason: 'Reinforces hashing concepts used in integrity checks and token verification.' },
  ],
};

export function getDefaultEstimatedHours(level: Level): number {
  if (level.id === 'I8') return 8;
  const diff = (level.difficulty ?? '').toLowerCase();
  if (diff === 'beginner') return 3.5;
  if (diff === 'advanced') return 6.5;
  return 5;
}

export function getWeeklyHoursFromConfig(config: RoadmapConfig): number {
  switch (config.availabilityPreset) {
    case '30_min_day':
      return 3.5;
    case '1_hour_day':
      return 7;
    case '2_hours_day':
      return 14;
    case 'custom':
    default:
      return Math.max(1, Math.min(40, Number(config.customWeeklyHours) || 7));
  }
}

export function getTargetWeeksFromConfig(config: RoadmapConfig): number {
  switch (config.timelinePreset) {
    case '2_weeks':
      return 2;
    case '4_weeks':
      return 4;
    case '8_weeks':
      return 8;
    case '12_weeks':
      return 12;
    case 'custom_date': {
      if (!config.customTargetDate) return 8;
      const target = new Date(config.customTargetDate);
      if (Number.isNaN(target.getTime())) return 8;
      const diffMs = target.getTime() - Date.now();
      const weeks = Math.ceil(diffMs / (7 * 24 * 60 * 60 * 1000));
      return Math.max(1, Math.min(52, weeks));
    }
    default:
      return 8;
  }
}

/**
 * Recursively gathers all prerequisite level IDs for a level and detects any cycle.
 */
export function resolveTransitivePrerequisites(
  levelId: string,
  role: string
): { transitive: string[]; hasCycle: boolean } {
  const routeSeq = getRoute(role).sequence;
  const visited = new Set<string>();
  const visiting = new Set<string>();
  let hasCycle = false;

  const visit = (id: string) => {
    if (visiting.has(id)) {
      hasCycle = true;
      return;
    }
    if (visited.has(id)) return;
    visiting.add(id);

    const lvl = levelsById[id];
    const reqs =
      id === 'I8'
        ? Array.from(new Set([...(lvl?.requires ?? []), ...routeSeq.slice(0, -1)]))
        : lvl?.requires ?? [];

    for (const req of reqs) {
      visit(req);
      visited.add(req);
    }

    visiting.delete(id);
  };

  visit(levelId);
  visited.delete(levelId);

  return { transitive: [...visited], hasCycle };
}

function computeLevelProgressPct(levelId: string, user: UserProfile): number {
  if (isLevelCompleted(levelId, user)) return 100;
  const quizPct = hasPassedQuiz(levelId, user) ? 35 : Object.hasOwn(user.scores, levelId) ? 15 : 0;
  const pracCount = Math.min(2, user.practiceDone[levelId]?.length ?? 0);
  const pracPct = pracCount * 20;
  const bossPct = user.bossCleared[levelId] ? 25 : 0;
  return Math.min(95, quizPct + pracPct + bossPct);
}

function buildWhyRecommended(
  level: Level,
  skillName: string,
  gap: SkillGapItem | undefined,
  evalRec: SkillEvaluationRecord | undefined,
  user: UserProfile,
  unmetReqs: string[],
  downstreamLevels: string[],
  completed: boolean
): string {
  if (completed) {
    return `Verified complete (+${level.xp} XP earned from quiz, practicals, and ${level.boss.name} boss). Preserved across career switches.`;
  }

  const downstreamHint =
    downstreamLevels.length > 0
      ? `Completing this level unlocks ${downstreamLevels.slice(0, 3).join(', ')}.`
      : `Required milestone toward your ${getRoleBlueprint(user.role).displayName} capstone.`;

  if (unmetReqs.length > 0) {
    return `Requires ${unmetReqs.join(', ')} first before you can verify this level. ${downstreamHint}`;
  }

  const bestScore = user.scores[level.id];
  const pracCount = user.practiceDone[level.id]?.length ?? 0;
  if (hasPassedQuiz(level.id, user) || pracCount > 0 || user.bossCleared[level.id]) {
    const parts: string[] = [];
    if (bestScore != null) parts.push(`quiz ${bestScore}/5`);
    if (pracCount > 0) parts.push(`${pracCount}/2 practicals verified`);
    if (user.bossCleared[level.id]) parts.push(`boss defeated`);
    return `In progress (${parts.join(', ')}). Finish the remaining verification steps to lock in ${level.xp} XP. ${downstreamHint}`;
  }

  if (evalRec && evalRec.questionsAttempted > 0 && evalRec.correctAnswers < evalRec.questionsAttempted) {
    return `${skillName} is recommended because your assessment recorded ${evalRec.correctAnswers}/${evalRec.questionsAttempted} correct on ${skillName} questions (${gap?.category ?? 'Needs practice'}). ${downstreamHint}`;
  }

  if (evalRec && evalRec.questionsSkipped > 0 && evalRec.questionsAttempted === 0) {
    return `You skipped ${evalRec.questionsSkipped} diagnostic item(s) for ${skillName}, leaving it unverified. ${downstreamHint}`;
  }

  if (gap && (gap.category === 'Missing foundation' || gap.category === 'Needs revision')) {
    return `Prioritised as a ${gap.category.toLowerCase()} in ${skillName} based on your recorded evidence (${gap.currentEvidence}). ${downstreamHint}`;
  }

  if (user.diagnosticHistory.length === 0) {
    return `Scheduled early in your prerequisite-ordered starting route while ${skillName} has not been assessed yet. ${downstreamHint}`;
  }

  return `Required ${getRoleBlueprint(user.role).displayName} curriculum quest covering ${level.topics ?? level.title}. ${downstreamHint}`;
}

export function generateCareerRoadmap(user: UserProfile, roleOverride?: string): CareerRoadmapPlan {
  const role = roleOverride ?? user.role;
  const route = getRoute(role);
  const blueprint = getRoleBlueprint(role);
  const config = user.roadmapConfig;

  const evaluations = evaluateRoleSkills(user, role);
  const coverage = computeRoleCoveragePercentage(evaluations);
  const gaps = detectSkillGaps(user, role);

  const evalBySkill = new Map<string, SkillEvaluationRecord>();
  for (const e of evaluations) evalBySkill.set(e.skillName, e);

  const gapBySkill = new Map<string, SkillGapItem>();
  for (const g of gaps) gapBySkill.set(g.skillName, g);

  const skillByLevel = new Map<string, { skillName: string; whyItMatters: string }>();
  for (const spec of blueprint.skills) {
    for (const lvlId of spec.levelIds) {
      if (!skillByLevel.has(lvlId)) {
        skillByLevel.set(lvlId, {
          skillName: spec.skillName,
          whyItMatters: spec.whyItMatters,
        });
      }
    }
  }

  // Step 2 & 3: Collect route levels + check transitive prerequisites & cycle guard
  const requiredSet = new Set<string>(route.sequence);
  let hasCycle = false;

  for (const lvlId of route.sequence) {
    const res = resolveTransitivePrerequisites(lvlId, role);
    if (res.hasCycle) hasCycle = true;
    for (const req of res.transitive) {
      requiredSet.add(req);
    }
  }

  // Preserve official route sequence index for tie-breaking; any extra transitive req gets 0
  const routeIndexMap = new Map<string, number>();
  route.sequence.forEach((id, idx) => routeIndexMap.set(id, idx));

  const requiredIds = [...requiredSet].sort(
    (a, b) => (routeIndexMap.get(a) ?? 999) - (routeIndexMap.get(b) ?? 999)
  );

  // Build adjacency & in-degree over requiredIds (remaining & completed)
  const depsOf = new Map<string, string[]>();
  const dependentsOf = new Map<string, string[]>();
  for (const id of requiredIds) {
    dependentsOf.set(id, []);
  }
  for (const id of requiredIds) {
    const lvl = levelsById[id];
    const directReqs =
      id === 'I8'
        ? Array.from(new Set([...(lvl?.requires ?? []), ...route.sequence.slice(0, -1)]))
        : (lvl?.requires ?? []).filter((r) => requiredSet.has(r));
    depsOf.set(id, directReqs);
    for (const r of directReqs) {
      dependentsOf.get(r)?.push(id);
    }
  }

  // Step 4–7: Separate completed levels (never repeated!) from remaining levels,
  // and topologically schedule remaining levels by gap + prerequisite priority.
  const completedIds = requiredIds.filter((id) => isLevelCompleted(id, user));
  const remainingSet = new Set(requiredIds.filter((id) => !isLevelCompleted(id, user)));

  const priorityScoreFor = (id: string): number => {
    const skillMeta = skillByLevel.get(id);
    const gap = skillMeta ? gapBySkill.get(skillMeta.skillName) : undefined;
    const progress = computeLevelProgressPct(id, user);
    const downstreamCount = dependentsOf.get(id)?.length ?? 0;

    if (config.focusPreference === 'balanced_route') {
      return 1000 - (routeIndexMap.get(id) ?? 999);
    }

    let score = 0;
    if (progress > 0) score += 140;
    if (gap) {
      if (gap.category === 'Missing foundation') score += 320;
      else if (gap.category === 'Needs revision') score += 240;
      else if (gap.category === 'Needs practice') score += 170;
      else if (gap.category === 'Not assessed') score += 90;
      else score += 30;
    } else {
      score += 60;
    }

    if (config.focusPreference === 'practical_first') {
      if (hasPassedQuiz(id, user)) score += 180;
      if ((user.practiceDone[id]?.length ?? 0) > 0) score += 120;
    }

    score += downstreamCount * 22;

    // Keep portfolio/interview/capstone at natural culmination unless explicitly unlocked early
    if (id === 'I6' || id === 'I7') score -= 120;
    if (id === 'I8') score -= 400;

    // Small deterministic tie-breaker favoring route order
    score -= (routeIndexMap.get(id) ?? 0) * 0.1;
    return score;
  };

  // Kahn's algorithm over remainingSet so every level strictly appears after its unmet prerequisites
  const inDegree = new Map<string, number>();
  for (const id of remainingSet) {
    const reqs = depsOf.get(id) ?? [];
    inDegree.set(id, reqs.filter((r) => remainingSet.has(r)).length);
  }

  const readyQueue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) readyQueue.push(id);
  }

  const orderedRemainingIds: string[] = [];
  while (readyQueue.length > 0) {
    readyQueue.sort((a, b) => priorityScoreFor(b) - priorityScoreFor(a));
    const currentId = readyQueue.shift()!;
    orderedRemainingIds.push(currentId);
    for (const dep of dependentsOf.get(currentId) ?? []) {
      if (!remainingSet.has(dep)) continue;
      const nextDeg = (inDegree.get(dep) ?? 1) - 1;
      inDegree.set(dep, nextDeg);
      if (nextDeg === 0) {
        readyQueue.push(dep);
      }
    }
  }

  // Cycle safety fallback (cannot occur in valid DAG, prevents silent drop if malformed)
  if (orderedRemainingIds.length < remainingSet.size) {
    hasCycle = true;
    for (const id of remainingSet) {
      if (!orderedRemainingIds.includes(id)) orderedRemainingIds.push(id);
    }
  }

  const masterOrderedIds = [...completedIds, ...orderedRemainingIds];
  let firstEligibleAssigned = false;

  const nodes: RoadmapQuestNode[] = masterOrderedIds
    .map((id, index) => {
      const level = levelsById[id];
      if (!level) return null;

      const worldIdx = Math.max(0, getWorldIndexForLevel(id));
      const worldName = worlds[worldIdx]?.name ?? level.world;
      const completed = isLevelCompleted(id, user);
      const unmet = getMissingPrerequisites(id, user);
      const { transitive } = resolveTransitivePrerequisites(id, role);
      const skillMeta = skillByLevel.get(id);
      const skillName = skillMeta?.skillName ?? level.topics ?? level.title;
      const gap = skillMeta ? gapBySkill.get(skillMeta.skillName) : undefined;
      const evalRec = skillMeta ? evalBySkill.get(skillMeta.skillName) : undefined;

      let status: RoadmapQuestStatus;
      if (completed) {
        status = 'completed';
      } else if (unmet.length > 0) {
        status = 'locked';
      } else if (!firstEligibleAssigned) {
        status = 'current';
        firstEligibleAssigned = true;
      } else {
        status = 'upcoming';
      }

      const defaultHours = getDefaultEstimatedHours(level);
      const overrideHours = config.levelHourOverrides[id];
      const hasCustomHours = typeof overrideHours === 'number' && overrideHours > 0;
      const totalEstimatedHours = hasCustomHours ? overrideHours : defaultHours;

      const progressPct = computeLevelProgressPct(id, user);
      const remainingHours = completed
        ? 0
        : Math.max(0.5, Math.round(totalEstimatedHours * (1 - progressPct / 100) * 2) / 2);

      const reqList =
        id === 'I8'
          ? Array.from(new Set([...level.requires, ...route.sequence.slice(0, -1)]))
          : level.requires;

      return {
        order: index + 1,
        level,
        worldIndex: worldIdx,
        worldName,
        skillCovered: skillName,
        gapCategory: completed ? 'Completed' : gap?.category ?? 'Not assessed',
        whyItMatters: skillMeta?.whyItMatters ?? level.objective,
        whyRecommended: buildWhyRecommended(
          level,
          skillName,
          gap,
          evalRec,
          user,
          unmet,
          dependentsOf.get(id) ?? [],
          completed
        ),
        status,
        quizBestScore: Object.hasOwn(user.scores, id) ? user.scores[id] : null,
        quizPassed: hasPassedQuiz(id, user),
        practiceCount: user.practiceDone[id]?.length ?? 0,
        practicePassed: hasCompletedPractice(id, user),
        bossCleared: Boolean(user.bossCleared[id]),
        progressPct,
        defaultEstimatedHours: defaultHours,
        estimatedTotalHours: totalEstimatedHours,
        estimatedRemainingHours: remainingHours,
        hasCustomHours,
        prerequisites: reqList,
        unmetPrerequisites: unmet,
        transitivePrerequisites: transitive,
        unlocksNext: dependentsOf.get(id) ?? [],
        priorityScore: priorityScoreFor(id),
        isCapstone: id === 'I8',
      };
    })
    .filter((n): n is RoadmapQuestNode => n !== null);

  const completedNodes = nodes.filter((n) => n.status === 'completed');
  const remainingNodes = nodes.filter((n) => n.status !== 'completed');
  const currentRecommendedQuest =
    remainingNodes.find((n) => n.status === 'current') ?? remainingNodes[0] ?? null;

  // Step 8: Optional advanced recommendations kept separate from required path
  const optionalAdvancedNodes: RoadmapOptionalNode[] = (
    OPTIONAL_ADVANCED_BY_ROLE[role] ?? []
  )
    .filter((opt) => !requiredSet.has(opt.id) && Boolean(levelsById[opt.id]))
    .map((opt) => {
      const lvl = levelsById[opt.id];
      const worldIdx = Math.max(0, getWorldIndexForLevel(opt.id));
      return {
        level: lvl,
        worldIndex: worldIdx,
        worldName: worlds[worldIdx]?.name ?? lvl.world,
        whyRecommended: opt.reason,
        prerequisites: lvl.requires,
        unmetPrerequisites: getMissingPrerequisites(opt.id, user),
        completed: isLevelCompleted(opt.id, user),
        estimatedHours: getDefaultEstimatedHours(lvl),
      };
    });

  // Career-relevant milestones
  const programmingIds = requiredIds.filter((id) => id.startsWith('P'));
  const domainCoreIds = requiredIds.filter(
    (id) => !id.startsWith('P') && !['I6', 'I7', 'I8'].includes(id)
  );
  const portfolioIds = requiredIds.filter((id) => id === 'S4' || id === 'I6');
  const interviewIds = requiredIds.filter((id) => id === 'I7');

  const firstPracticalDoneCount = requiredIds.reduce(
    (sum, id) => sum + (user.practiceDone[id]?.length ?? 0),
    0
  );
  const capstoneDraft = user.projectDrafts[role];
  const capstoneDraftSaved = Boolean(capstoneDraft?.summary?.trim());

  const findLastOrderOf = (ids: string[]) => {
    const orders = ids
      .map((id) => nodes.find((n) => n.level.id === id)?.order ?? 0)
      .filter((o) => o > 0);
    return orders.length > 0 ? Math.max(...orders) : nodes.length;
  };

  const milestones: RoadmapMilestone[] = [
    ...(programmingIds.length > 0
      ? [
          {
            id: 'prog-foundations',
            title: 'Programming Foundations Complete',
            description: `Complete core programming quests (${programmingIds.join(', ')}) required for ${blueprint.displayName}.`,
            achieved: programmingIds.every((id) => isLevelCompleted(id, user)),
            progressText: `${programmingIds.filter((id) => isLevelCompleted(id, user)).length}/${programmingIds.length} verified`,
            relatedLevelIds: programmingIds,
            afterOrder: findLastOrderOf(programmingIds),
          },
        ]
      : []),
    {
      id: 'first-practical',
      title: 'First Practical Challenge Passed',
      description: 'Verify at least one practical exercise in the Coding Arena.',
      achieved: firstPracticalDoneCount >= 1,
      progressText: firstPracticalDoneCount >= 1 ? `${firstPracticalDoneCount} practicals verified` : '0/1 verified',
      relatedLevelIds: requiredIds.slice(0, 2),
      afterOrder: Math.max(1, Math.min(2, nodes.length)),
    },
    ...(domainCoreIds.length > 0
      ? [
          {
            id: 'career-fundamentals',
            title: 'Career Fundamentals Complete',
            description: `Verify core ${blueprint.displayName} levels (${domainCoreIds.slice(0, 4).join(', ')}${domainCoreIds.length > 4 ? '…' : ''}).`,
            achieved: domainCoreIds.every((id) => isLevelCompleted(id, user)),
            progressText: `${domainCoreIds.filter((id) => isLevelCompleted(id, user)).length}/${domainCoreIds.length} verified`,
            relatedLevelIds: domainCoreIds,
            afterOrder: findLastOrderOf(domainCoreIds),
          },
        ]
      : []),
    {
      id: 'skills-demonstrated',
      title: 'Technical Skills Demonstrated',
      description: `Verify at least half of the required skills on the ${blueprint.displayName} skill rubric.`,
      achieved: coverage.verifiedCount >= Math.ceil(coverage.totalCount * 0.5),
      progressText: `${coverage.verifiedCount}/${coverage.totalCount} skills demonstrated`,
      relatedLevelIds: domainCoreIds.slice(0, 3),
      afterOrder: Math.max(1, Math.floor(nodes.length * 0.65)),
    },
    ...(portfolioIds.length > 0
      ? [
          {
            id: 'portfolio-prepared',
            title: 'Portfolio Prepared',
            description: 'Complete Git collaboration (S4) and Portfolio & Resume (I6) verification.',
            achieved: portfolioIds.every((id) => isLevelCompleted(id, user)),
            progressText: `${portfolioIds.filter((id) => isLevelCompleted(id, user)).length}/${portfolioIds.length} verified`,
            relatedLevelIds: portfolioIds,
            afterOrder: findLastOrderOf(portfolioIds),
          },
        ]
      : []),
    ...(interviewIds.length > 0
      ? [
          {
            id: 'interview-complete',
            title: 'Interview Practice Complete',
            description: 'Verify Interview Studio (I7) structured problem explanations and boss checks.',
            achieved: interviewIds.every((id) => isLevelCompleted(id, user)),
            progressText: isLevelCompleted('I7', user) ? 'I7 Verified' : 'Pending I7',
            relatedLevelIds: interviewIds,
            afterOrder: findLastOrderOf(interviewIds),
          },
        ]
      : []),
    {
      id: 'capstone-verified',
      title: 'Capstone Project Verified',
      description: `Complete Capstone (I8) and record evidence for "${route.project}".`,
      achieved: isLevelCompleted('I8', user) && capstoneDraftSaved,
      progressText: isLevelCompleted('I8', user)
        ? capstoneDraftSaved
          ? 'I8 + Draft Saved'
          : 'I8 Verified · Save Draft'
        : 'Pending I8',
      relatedLevelIds: ['I8'],
      afterOrder: nodes.length,
    },
  ];

  const nextMilestone = milestones.find((m) => !m.achieved) ?? null;

  // Weekly Scheduling (allocating remaining quests into weeks strictly preserving topological order)
  const weeklyHours = getWeeklyHoursFromConfig(config);
  const targetWeeks = getTargetWeeksFromConfig(config);
  const totalRemainingHours =
    Math.round(
      remainingNodes.reduce((sum, n) => sum + n.estimatedRemainingHours, 0) * 10
    ) / 10;

  const weeks: WeeklyScheduleWeek[] = [];
  if (remainingNodes.length > 0) {
    let weekNum = 1;
    let currentWeekQuests: RoadmapQuestNode[] = [];
    let currentWeekHours = 0;

    for (const node of remainingNodes) {
      const h = node.estimatedRemainingHours;
      if (currentWeekQuests.length > 0 && currentWeekHours + h > weeklyHours * 1.1) {
        weeks.push({
          weekNumber: weekNum,
          label: `Week ${weekNum}`,
          quests: currentWeekQuests,
          allocatedHours: Math.round(currentWeekHours * 10) / 10,
          capacityHours: weeklyHours,
        });
        weekNum += 1;
        currentWeekQuests = [node];
        currentWeekHours = h;
      } else {
        currentWeekQuests.push(node);
        currentWeekHours += h;
      }
    }

    if (currentWeekQuests.length > 0) {
      weeks.push({
        weekNumber: weekNum,
        label: `Week ${weekNum}`,
        quests: currentWeekQuests,
        allocatedHours: Math.round(currentWeekHours * 10) / 10,
        capacityHours: weeklyHours,
      });
    }
  }

  const weeksNeeded = weeks.length;
  const targetCapacityHours = Math.round(weeklyHours * targetWeeks * 10) / 10;
  const isRealistic =
    remainingNodes.length === 0 || weeksNeeded <= targetWeeks;
  const suggestedDailyHours =
    targetWeeks > 0
      ? Math.round((totalRemainingHours / (targetWeeks * 7)) * 10) / 10
      : 1;

  const realismExplanation = isRealistic
    ? `At ${weeklyHours} estimated hrs/week, your ${remainingNodes.length} remaining quest(s) fit within your ${targetWeeks}-week target (~${weeksNeeded} week(s) estimated).`
    : `Your target of ${targetWeeks} week(s) at ${weeklyHours} hrs/week (${targetCapacityHours} hrs available) is shorter than the ${totalRemainingHours} estimated hours needed for all ${remainingNodes.length} remaining quests. Essential prerequisites have NOT been removed to fit a shorter window.`;

  const suggestedPracticalSchedule = isRealistic
    ? 'Keep your steady weekly pace and verify quizzes + Coding Arena tasks together.'
    : `Practical suggestion: extend your target timeline to ${Math.max(weeksNeeded, Math.ceil(totalRemainingHours / weeklyHours))} weeks at ${weeklyHours} hrs/week, or adjust availability toward ~${Math.min(4, Math.max(1, suggestedDailyHours))} hrs/day.`;

  const totalRouteXp = nodes.reduce((sum, n) => sum + n.level.xp, 0);
  const verifiedXpInRoute = completedNodes.reduce((sum, n) => sum + n.level.xp, 0);
  const completionPct =
    nodes.length > 0 ? Math.round((completedNodes.length / nodes.length) * 100) : 0;

  const remainingGapCount = gaps.filter((g) => g.category !== 'Demonstrated').length;
  const verifiedPracticalsInRoute = requiredIds.reduce(
    (sum, id) => sum + (user.practiceDone[id]?.length ?? 0),
    0
  );
  const verifiedBossesInRoute = requiredIds.filter((id) => Boolean(user.bossCleared[id])).length;
  const demonstratedSkills = evaluations
    .filter((e) => e.classification === 'STRONG' || e.classification === 'INTERMEDIATE')
    .map((e) => `${e.skillName} (${e.classification})`);

  const pathCompleted =
    nodes.length > 0 && completedNodes.length === nodes.length;

  return {
    role,
    roleDisplayName: blueprint.displayName,
    capstoneProject: route.project,
    capstoneChecks: route.checks,
    capstoneEvidence: route.evidence,
    hasCycle,
    nodes,
    completedNodes,
    remainingNodes,
    optionalAdvancedNodes,
    currentRecommendedQuest,
    milestones,
    nextMilestone,
    schedule: {
      weeklyHours,
      targetWeeks,
      targetCapacityHours,
      totalEstimatedRemainingHours: totalRemainingHours,
      weeksNeeded,
      isRealistic,
      realismExplanation,
      suggestedPracticalSchedule,
      weeks,
    },
    summary: {
      requiredCount: nodes.length,
      completedCount: completedNodes.length,
      remainingCount: remainingNodes.length,
      completionPct,
      verifiedXpInRoute,
      totalRouteXp,
      remainingGapCount,
      coveragePct: coverage.coveragePct,
      estimatedRemainingHours: totalRemainingHours,
      pathCompleted,
      capstoneDraftSaved,
      verifiedPracticalsInRoute,
      verifiedBossesInRoute,
      demonstratedSkills,
    },
  };
}

export function buildLearningSummaryText(
  user: UserProfile,
  plan: CareerRoadmapPlan
): string {
  const draft = user.projectDrafts[plan.role];
  const lines = [
    '============================================================',
    'SECOND BELL — VERIFIED LEARNING ROADMAP SUMMARY',
    '============================================================',
    `Student: ${user.name}${user.nickname ? ` ("${user.nickname}")` : ''} (${user.playerId})`,
    `Department / Year: ${user.department} · ${user.yearOfStudy}`,
    `Career Route: ${plan.roleDisplayName}`,
    `Generated: ${new Date().toLocaleDateString()}`,
    '',
    'PROGRESS SUMMARY',
    `Required Levels Completed: ${plan.summary.completedCount} / ${plan.summary.requiredCount} (${plan.summary.completionPct}%)`,
    `Route XP Verified: ${plan.summary.verifiedXpInRoute} / ${plan.summary.totalRouteXp} XP`,
    `Verified Practicals in Route: ${plan.summary.verifiedPracticalsInRoute}`,
    `Bosses Defeated in Route: ${plan.summary.verifiedBossesInRoute}`,
    `Role Skill Coverage: ${plan.summary.coveragePct}%`,
    '',
    'SKILLS DEMONSTRATED',
    ...(plan.summary.demonstratedSkills.length > 0
      ? plan.summary.demonstratedSkills.map((s) => `- ${s}`)
      : ['- Complete quizzes, Coding Arena practicals, and bosses to verify skills.']),
    '',
    'CAPSTONE PROJECT',
    `Project: ${plan.capstoneProject}`,
    `Evidence Draft Saved: ${plan.summary.capstoneDraftSaved ? 'Yes' : 'Not yet'}`,
    ...(draft?.summary ? [`Summary: ${draft.summary}`] : []),
    ...(draft?.repoUrl ? [`Repository: ${draft.repoUrl}`] : []),
    '',
    'COMPLETED LEVELS',
    ...plan.completedNodes.map(
      (n) => `- ${n.level.id}: ${n.level.title} (+${n.level.xp} XP)`
    ),
    '',
    'NOTICE',
    'Completing this learning path represents verified educational progress inside',
    'SECOND BELL and does not guarantee internship selection or employment.',
  ];
  return lines.join('\n');
}
