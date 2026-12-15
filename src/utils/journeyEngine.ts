import {
  ACHIEVEMENTS,
  getEarnedXp,
  getMissingPrerequisites,
  getPlayerRank,
  getRoute,
  getWorldIndexForLevel,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levels,
  levelsById,
  worlds,
} from '../data/loadCurriculum';
import { WARDROBE_CATALOG } from '../hooks/useUserProfile';
import type { LevelTabId, UserProfile } from '../types/curriculum';
import { generateCareerRoadmap } from './roadmapEngine';
import { detectSkillGaps } from './skillEvaluation';

export type NextActionReason =
  | 'unfinished_onboarding'
  | 'active_assessment'
  | 'unfinished_quest'
  | 'missing_prerequisite'
  | 'priority_skill_gap'
  | 'route_next'
  | 'project_milestone'
  | 'capstone'
  | 'optional_advanced'
  | 'mastered_all';

export interface ResolvedNextAction {
  reason: NextActionReason;
  stageLabel: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  to: string;
  levelId?: string;
  tab?: LevelTabId;
  stage?:
    | 'onboarding'
    | 'assessment'
    | 'overview'
    | 'learn'
    | 'quiz'
    | 'practice'
    | 'boss'
    | 'projects'
    | 'passport';
  worldIndex?: number;
}

export interface QuestEntryResolution {
  entryTab: LevelTabId;
  isFirstVisit: boolean;
  isCompleted: boolean;
  initialSectionIdx: number;
  resumeLabel: string;
}

export interface LevelCompletionRewards {
  xpEarned: number;
  previousXp: number;
  newXp: number;
  previousRank: ReturnType<typeof getPlayerRank>;
  newRank: ReturnType<typeof getPlayerRank>;
  rankedUp: boolean;
  unlockedAchievements: (typeof ACHIEVEMENTS)[number][];
  unlockedWardrobeItems: (typeof WARDROBE_CATALOG)[number][];
  newlyUnlockedLevelIds: string[];
}

export interface ContextualNovaTipData {
  id: string;
  badge: string;
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
}

/**
 * Checks whether an incomplete level is solely awaiting manual/Pending Review on its remaining
 * practical exercises (meaning no local auto-verifiable step remains blocked by it).
 * Used so Pending Review never locks or hijacks progression toward unrelated eligible levels.
 */
export function isLevelOnlyAwaitingPendingReview(levelId: string, user: UserProfile): boolean {
  if (isLevelCompleted(levelId, user)) return false;
  if (!hasPassedQuiz(levelId, user)) return false;
  if (hasCompletedPractice(levelId, user)) return false;

  const level = levelsById[levelId];
  const totalExercises = level?.practice?.length ?? 3;
  const verifiedIndices = new Set(user.practiceDone[levelId] ?? []);
  let pendingCount = 0;
  for (let i = 0; i < totalExercises; i++) {
    if (verifiedIndices.has(i)) continue;
    const sub = user.arenaSubmissions?.[`${levelId}-${i}`];
    if (sub?.status === 'Pending Review') {
      pendingCount += 1;
    }
  }
  // If user has already submitted >=2 exercises that are marked Pending Review,
  // do not block unrelated route progression behind manual verification.
  return verifiedIndices.size + pendingCount >= 2;
}

export function hasActiveIncompleteWork(levelId: string, user: UserProfile): boolean {
  if (!levelsById[levelId]) return false;
  if (isLevelCompleted(levelId, user)) return false;
  if (getMissingPrerequisites(levelId, user).length > 0) return false;
  if (isLevelOnlyAwaitingPendingReview(levelId, user)) return false;

  if (user.quizDrafts?.[levelId]) return true;
  if (user.arenaDrafts?.[`boss-${levelId}`]) return true;
  if (Object.keys(user.arenaDrafts ?? {}).some((k) => k.startsWith(`${levelId}-`))) return true;
  if (Object.hasOwn(user.scores ?? {}, levelId)) return true;
  if ((user.practiceDone[levelId]?.length ?? 0) > 0) return true;
  if (Boolean(user.bossCleared[levelId])) return true;
  if (user.visitedLessons.includes(levelId)) return true;
  if ((user.readingProgress[levelId] ?? 0) > 0) return true;
  if ((user.learningSectionProgress?.[levelId] ?? 0) > 0) return true;

  return false;
}

export function getQuestResumeStage(
  levelId: string,
  user: UserProfile
): {
  stage: 'learn' | 'quiz' | 'practice' | 'boss';
  tab: LevelTabId;
  to: string;
  label: string;
  detail: string;
  nextPracticeIdx: number;
} {
  const lvl = levelsById[levelId];
  const title = lvl ? `${levelId}: ${lvl.title}` : levelId;
  const quizOk = hasPassedQuiz(levelId, user);
  const practiceOk = hasCompletedPractice(levelId, user);
  const bossOk = Boolean(user.bossCleared[levelId]);

  const doneSet = new Set(user.practiceDone[levelId] ?? []);
  const totalPractices = lvl?.practice?.length ?? 3;
  let nextPracticeIdx = 0;
  for (let i = 0; i < totalPractices; i++) {
    if (!doneSet.has(i)) {
      nextPracticeIdx = i;
      break;
    }
  }

  // If user has an explicit active quiz draft and hasn't passed yet
  if (user.quizDrafts?.[levelId] && !quizOk) {
    const draft = user.quizDrafts[levelId];
    const answered = Object.keys(draft.selectedAnswers ?? {}).length;
    return {
      stage: 'quiz',
      tab: 'quiz',
      to: `/quest/${levelId}`,
      label: `Resume ${levelId} Knowledge Quest`,
      detail: `Question ${draft.currentIdx + 1} of 5 · ${answered} answered`,
      nextPracticeIdx,
    };
  }

  // If quiz + practice are done and boss remains
  if ((quizOk && practiceOk && !bossOk) || user.arenaDrafts?.[`boss-${levelId}`]) {
    return {
      stage: 'boss',
      tab: 'boss',
      to: `/boss/${levelId}`,
      label: `Challenge ${levelId} Boss: ${lvl?.boss.name ?? 'Boss'}`,
      detail: 'Quiz & Practice verified · Defeat boss to claim XP',
      nextPracticeIdx,
    };
  }

  // If quiz is passed or user has an active practice arena draft
  const hasArenaDraft = Object.keys(user.arenaDrafts ?? {}).some((k) =>
    k.startsWith(`${levelId}-`)
  );
  if ((quizOk && !practiceOk) || (!quizOk && hasArenaDraft)) {
    const doneCount = doneSet.size;
    return {
      stage: 'practice',
      tab: 'practice',
      to: `/arena/${levelId}`,
      label:
        doneCount > 0
          ? `Continue ${levelId} Practice (${doneCount}/2 verified)`
          : `Enter ${levelId} Practice Arena`,
      detail: `${title} · Exercise 0${nextPracticeIdx + 1}`,
      nextPracticeIdx,
    };
  }

  // If user failed or finished reading >= 85% and last visited quiz
  if (!quizOk && ((user.readingProgress[levelId] ?? 0) >= 85 || user.lastSection?.[levelId] === 'quiz')) {
    return {
      stage: 'quiz',
      tab: 'quiz',
      to: `/quest/${levelId}`,
      label: `Take ${levelId} Knowledge Quest`,
      detail: `${title} · Score 4/5 or higher to unlock Practice Arena`,
      nextPracticeIdx,
    };
  }

  const savedSec = user.learningSectionProgress?.[levelId] ?? 0;
  return {
    stage: 'learn',
    tab: 'learn',
    to: `/quest/${levelId}`,
    label: `Continue Studying ${title}`,
    detail: savedSec > 0 ? `Resuming Study Section ${savedSec + 1} of 5` : lvl?.objective ?? title,
    nextPracticeIdx,
  };
}

/**
 * Deterministic Next-Action Resolver obeying the exact platform priority hierarchy:
 * 0. Unfinished onboarding
 * 1. Active unfinished diagnostic assessment
 * 2. Active unfinished quest (never stalling on Pending Review)
 * 3. Unmet prerequisite for the active career path
 * 4. Priority skill gap from diagnostics
 * 5. Next eligible level in the career path (excluding capstone I8 until ready)
 * 6. Eligible career project milestone
 * 7. Final Capstone (I8)
 * 8. Optional advanced quest
 */
export function resolveNextAction(user: UserProfile): ResolvedNextAction {
  const route = getRoute(user.role);

  // 0. Unfinished onboarding
  if (!user.created) {
    if (user.onboardingState?.started) {
      const step = Math.max(1, Math.min(5, user.onboardingState.currentStep || 1));
      return {
        reason: 'unfinished_onboarding',
        stageLabel: `Onboarding · Step ${step} of 5`,
        label: 'Resume Character Setup',
        shortLabel: 'Resume Setup',
        subtitle: `Saved at Step ${step} of 5 · Pick up right where you paused`,
        to: '/character',
        stage: 'onboarding',
      };
    }
    return {
      reason: 'unfinished_onboarding',
      stageLabel: 'Getting Started',
      label: 'Create Your Explorer',
      shortLabel: 'Start Adventure',
      subtitle: 'Customise your character, choose a direction, and meet NOVA',
      to: '/character',
      stage: 'onboarding',
    };
  }

  // 1. Active unfinished diagnostic assessment
  if (user.diagnosticDraft && (user.diagnosticDraft.questionIds?.length ?? 0) > 0) {
    const total = user.diagnosticDraft.questionIds.length;
    const answered = Object.values(user.diagnosticDraft.answers ?? {}).filter(
      (v) => v !== null && v !== undefined
    ).length;
    return {
      reason: 'active_assessment',
      stageLabel: 'Assessment In Progress',
      label: 'Resume Skill Assessment',
      shortLabel: 'Resume Assessment',
      subtitle: `${answered}/${total} diagnostic items saved · Continue without losing answers`,
      to: '/assessment',
      stage: 'assessment',
    };
  }

  // 2. Active unfinished quest
  const activeCandidates: string[] = [];
  if (user.last && hasActiveIncompleteWork(user.last, user)) {
    activeCandidates.push(user.last);
  }
  for (const id of route.sequence) {
    if (!activeCandidates.includes(id) && hasActiveIncompleteWork(id, user)) {
      activeCandidates.push(id);
    }
  }
  for (const lvl of levels) {
    if (!activeCandidates.includes(lvl.id) && hasActiveIncompleteWork(lvl.id, user)) {
      activeCandidates.push(lvl.id);
    }
  }

  if (activeCandidates.length > 0) {
    const activeId = activeCandidates[0];
    const stageInfo = getQuestResumeStage(activeId, user);
    const worldIdx = Math.max(0, getWorldIndexForLevel(activeId));
    return {
      reason: 'unfinished_quest',
      stageLabel: `Active Quest · ${activeId}`,
      label: stageInfo.label,
      shortLabel: `Resume ${activeId}`,
      subtitle: stageInfo.detail,
      to: stageInfo.to,
      levelId: activeId,
      tab: stageInfo.tab,
      stage: stageInfo.stage,
      worldIndex: worldIdx,
    };
  }

  // Helper to locate first eligible unmet prerequisite recursively
  const findEligiblePrerequisite = (targetId: string): string | null => {
    const missing = getMissingPrerequisites(targetId, user);
    for (const reqId of missing) {
      if (isLevelCompleted(reqId, user)) continue;
      if (getMissingPrerequisites(reqId, user).length === 0) {
        return reqId;
      }
      const deeper = findEligiblePrerequisite(reqId);
      if (deeper) return deeper;
    }
    return null;
  };

  // 3. Unmet mandatory prerequisite on active route
  const firstIncompleteRouteId = route.sequence.find((id) => !isLevelCompleted(id, user));
  if (firstIncompleteRouteId) {
    const blockerId = findEligiblePrerequisite(firstIncompleteRouteId);
    if (blockerId) {
      const blocker = levelsById[blockerId];
      const worldIdx = Math.max(0, getWorldIndexForLevel(blockerId));
      return {
        reason: 'missing_prerequisite',
        stageLabel: `Prerequisite for ${firstIncompleteRouteId}`,
        label: `Unlock ${firstIncompleteRouteId} via ${blockerId}: ${blocker?.title ?? ''}`,
        shortLabel: `Start ${blockerId}`,
        subtitle: `Completing ${blockerId} unlocks downstream progress on your ${user.role} route`,
        to: `/quest/${blockerId}`,
        levelId: blockerId,
        tab: 'overview',
        stage: 'overview',
        worldIndex: worldIdx,
      };
    }
  }

  // 4. Priority skill gap (diagnosed weak/foundation gap with eligible quest)
  const gaps = detectSkillGaps(user, user.role).filter(
    (g) => g.category !== 'Demonstrated' && g.category !== 'Not assessed'
  );
  for (const gap of gaps) {
    const recId = gap.recommendedLevelId;
    if (!recId || isLevelCompleted(recId, user)) continue;
    if (isLevelOnlyAwaitingPendingReview(recId, user)) continue;

    const eligibleId =
      getMissingPrerequisites(recId, user).length === 0
        ? recId
        : findEligiblePrerequisite(recId);

    if (eligibleId && !isLevelOnlyAwaitingPendingReview(eligibleId, user)) {
      const lvl = levelsById[eligibleId];
      const worldIdx = Math.max(0, getWorldIndexForLevel(eligibleId));
      return {
        reason: 'priority_skill_gap',
        stageLabel: `Priority Skill Gap · ${gap.category}`,
        label: `Focus ${eligibleId}: ${lvl?.title ?? gap.skillName}`,
        shortLabel: `Train ${eligibleId}`,
        subtitle: `Targets your ${gap.skillName} gap (${gap.currentEvidence.split('·')[0].trim()})`,
        to: `/quest/${eligibleId}`,
        levelId: eligibleId,
        tab: 'overview',
        stage: 'overview',
        worldIndex: worldIdx,
      };
    }
  }

  // 5. Next eligible level in active career route (pre-capstone)
  const nonCapstoneEligible = route.sequence
    .filter((id) => id !== 'I8')
    .find(
      (id) =>
        !isLevelCompleted(id, user) &&
        getMissingPrerequisites(id, user).length === 0 &&
        !isLevelOnlyAwaitingPendingReview(id, user)
    );

  if (nonCapstoneEligible) {
    const lvl = levelsById[nonCapstoneEligible];
    const worldIdx = Math.max(0, getWorldIndexForLevel(nonCapstoneEligible));
    return {
      reason: 'route_next',
      stageLabel: user.exploringBeforeDeciding
        ? 'Explorer Path · Core Foundations'
        : `${user.role} Track`,
      label: `Start ${nonCapstoneEligible}: ${lvl?.title ?? 'Next Quest'}`,
      shortLabel: `Start ${nonCapstoneEligible}`,
      subtitle: `${worlds[worldIdx]?.name ?? lvl?.world ?? 'Learning World'} · +${lvl?.xp ?? 0} XP`,
      to: `/quest/${nonCapstoneEligible}`,
      levelId: nonCapstoneEligible,
      tab: 'overview',
      stage: 'overview',
      worldIndex: worldIdx,
    };
  }

  // 6. Eligible project milestone (before or alongside capstone)
  const hasProjectEvidence =
    Boolean(user.projectDrafts?.[user.role]?.summary?.trim()) ||
    Object.values(user.projectWorkspaces ?? {}).some((w) => Boolean(w?.repoUrl?.trim()));
  const preCapstoneDone = route.sequence
    .filter((id) => id !== 'I8')
    .every((id) => isLevelCompleted(id, user));

  if ((preCapstoneDone && !hasProjectEvidence) || Object.keys(user.projectWorkspaces ?? {}).length > 0 && !isLevelCompleted('I8', user) && getMissingPrerequisites('I8', user).length > 0) {
    return {
      reason: 'project_milestone',
      stageLabel: 'Project Milestone',
      label: `Document ${user.role} Capstone Evidence`,
      shortLabel: 'Open Project Arena',
      subtitle: `Capture implementation notes & architecture for ${route.project}`,
      to: '/projects',
      stage: 'projects',
    };
  }

  // 7. Capstone (I8)
  if (!isLevelCompleted('I8', user) && getMissingPrerequisites('I8', user).length === 0) {
    const i8 = levelsById['I8'];
    return {
      reason: 'capstone',
      stageLabel: 'Final Capstone',
      label: `Challenge Capstone I8: ${i8?.title ?? 'Capstone Showcase'}`,
      shortLabel: 'Start I8 Capstone',
      subtitle: `All ${user.role} prerequisites verified · +${i8?.xp ?? 250} XP finale`,
      to: '/quest/I8',
      levelId: 'I8',
      tab: 'overview',
      stage: 'overview',
      worldIndex: Math.max(0, getWorldIndexForLevel('I8')),
    };
  }

  // 8. Optional advanced recommendation
  const plan = generateCareerRoadmap(user);
  const nextOptional = plan.optionalAdvancedNodes.find(
    (opt) =>
      !opt.completed &&
      opt.unmetPrerequisites.length === 0 &&
      !isLevelOnlyAwaitingPendingReview(opt.level.id, user)
  );
  if (nextOptional) {
    return {
      reason: 'optional_advanced',
      stageLabel: 'Optional Mastery Quest',
      label: `Advance with ${nextOptional.level.id}: ${nextOptional.level.title}`,
      shortLabel: `Explore ${nextOptional.level.id}`,
      subtitle: nextOptional.whyRecommended,
      to: `/quest/${nextOptional.level.id}`,
      levelId: nextOptional.level.id,
      tab: 'overview',
      stage: 'overview',
      worldIndex: nextOptional.worldIndex,
    };
  }

  // Ultimate fallback: Skill Passport
  return {
    reason: 'mastered_all',
    stageLabel: 'Verified Track Complete',
    label: 'Inspect Verified Skill Passport',
    shortLabel: 'Skill Passport',
    subtitle: `${getEarnedXp(user).toLocaleString()} Verified XP across your Second Bell journey`,
    to: '/passport',
    stage: 'passport',
  };
}

/**
 * Determines which tab a quest page should open on automatically:
 * - First visit -> 'overview'
 * - Returning unfinished -> exact saved stage / active stage
 * - Verified complete -> 'overview' with completion summary
 */
export function resolveQuestEntryTab(levelId: string, user: UserProfile): QuestEntryResolution {
  const completed = isLevelCompleted(levelId, user);
  const savedSection = Math.max(0, Math.min(4, user.learningSectionProgress?.[levelId] ?? 0));

  if (completed) {
    return {
      entryTab: 'overview',
      isFirstVisit: false,
      isCompleted: true,
      initialSectionIdx: savedSection,
      resumeLabel: 'Level Verified & Complete',
    };
  }

  const visited = user.visitedLessons.includes(levelId);
  const hasQuizAttempt = Object.hasOwn(user.scores ?? {}, levelId) || Boolean(user.quizDrafts?.[levelId]);
  const hasPractice =
    (user.practiceDone[levelId]?.length ?? 0) > 0 ||
    Object.keys(user.arenaDrafts ?? {}).some((k) => k.startsWith(`${levelId}-`));
  const hasBoss = Boolean(user.bossCleared[levelId]) || Boolean(user.arenaDrafts?.[`boss-${levelId}`]);

  if (!visited && !hasQuizAttempt && !hasPractice && !hasBoss) {
    return {
      entryTab: 'overview',
      isFirstVisit: true,
      isCompleted: false,
      initialSectionIdx: 0,
      resumeLabel: 'Begin Quest',
    };
  }

  const stage = getQuestResumeStage(levelId, user);
  // Keep user inside the LearningQuestPage tabs when opening /quest/:levelId
  let entryTab: LevelTabId = user.lastSection?.[levelId] ?? stage.tab;
  if (stage.stage === 'quiz') entryTab = 'quiz';
  else if (stage.stage === 'practice' && !hasCompletedPractice(levelId, user)) entryTab = 'practice';
  else if (stage.stage === 'boss' && !user.bossCleared[levelId]) entryTab = 'boss';
  else if (stage.stage === 'learn') entryTab = 'learn';

  return {
    entryTab,
    isFirstVisit: false,
    isCompleted: false,
    initialSectionIdx: savedSection,
    resumeLabel: stage.label,
  };
}

export function computeLevelCompletionRewards(
  beforeUser: UserProfile,
  afterUser: UserProfile,
  levelId: string
): LevelCompletionRewards {
  const level = levelsById[levelId];
  const previousXp = getEarnedXp(beforeUser);
  const newXp = getEarnedXp(afterUser);
  const previousRank = getPlayerRank(previousXp);
  const newRank = getPlayerRank(newXp);

  const unlockedAchievements = ACHIEVEMENTS.filter(
    (a) => !a.isUnlocked(beforeUser) && a.isUnlocked(afterUser)
  );

  const prevWardrobe = new Set(beforeUser.wardrobeUnlocked ?? []);
  const newlyUnlockedWardrobeIds = (afterUser.wardrobeUnlocked ?? []).filter(
    (id) => !prevWardrobe.has(id)
  );
  const unlockedWardrobeItems = WARDROBE_CATALOG.filter((item) =>
    newlyUnlockedWardrobeIds.includes(item.id)
  );

  const newlyUnlockedLevelIds = levels
    .filter(
      (l) =>
        l.id !== levelId &&
        !isLevelCompleted(l.id, afterUser) &&
        getMissingPrerequisites(l.id, afterUser).length === 0 &&
        getMissingPrerequisites(l.id, beforeUser).length > 0
    )
    .map((l) => l.id);

  return {
    xpEarned: level?.xp ?? Math.max(0, newXp - previousXp),
    previousXp,
    newXp,
    previousRank,
    newRank,
    rankedUp: newRank.level > previousRank.level,
    unlockedAchievements,
    unlockedWardrobeItems,
    newlyUnlockedLevelIds,
  };
}

export function getContextualNovaTip(
  context:
    | 'learn'
    | 'quiz'
    | 'quiz_fail'
    | 'practice_fail'
    | 'world_map'
    | 'projects'
    | 'level_complete'
    | 'assessment',
  user: UserProfile,
  extra?: {
    levelId?: string;
    weakTopics?: string[];
    failureCount?: number;
    errorSummary?: string;
    worldName?: string;
  }
): ContextualNovaTipData | null {
  const levelId = extra?.levelId ?? user.last;
  const lvl = levelsById[levelId];
  const id = `${context}:${levelId || 'global'}`;
  if (user.dismissedNovaTips?.includes(id)) return null;

  switch (context) {
    case 'learn':
      return {
        id,
        badge: 'NOVA Study Coach',
        title: `Focusing on ${lvl?.id ?? ''}: ${lvl?.title ?? 'Study Notes'}`,
        message: `Focus on why ${lvl?.topics?.split(',')[0]?.trim() || 'this concept'} behaves the way it does under edge cases. Jot down one concrete takeaway before starting the Knowledge Quest.`,
      };
    case 'quiz':
      return {
        id,
        badge: 'NOVA Quest Hint',
        title: '4/5 Accuracy Unlocks the Practice Arena',
        message:
          'Flag uncertain questions to review before submitting. Your answers save automatically if you need to pause and check the Study Notes.',
      };
    case 'quiz_fail': {
      const missed = extra?.weakTopics?.slice(0, 2).join(' & ') || lvl?.topics?.split(',')[0] || 'core concepts';
      return {
        id,
        badge: 'NOVA Recovery Plan',
        title: `Focus revision on ${missed}`,
        message: `You do not need to re-read everything. Revisit the highlighted ${missed} section in Study Notes, then retry the Knowledge Quest immediately.`,
      };
    }
    case 'practice_fail': {
      const count = extra?.failureCount ?? 1;
      return {
        id,
        badge: 'NOVA Debug Partner',
        title:
          count >= 2
            ? 'Let us inspect the mismatch together'
            : 'Trace your failing test case step by step',
        message:
          count >= 2
            ? 'Compare your Actual output against Expected output above, and open the revealed progressive hint before adjusting your edge-case handling.'
            : extra?.errorSummary
            ? `Check "${extra.errorSummary.slice(0, 95)}" and test with a minimal boundary input first.`
            : 'Verify return types, boundary conditions, and exact output formatting against Test Case 1.',
      };
    }
    case 'world_map': {
      const next = resolveNextAction(user);
      return {
        id,
        badge: 'NOVA Navigator',
        title: `Recommended from ${extra?.worldName ?? 'World Atlas'}: ${next.shortLabel}`,
        message: next.subtitle,
        actionLabel: next.shortLabel,
        actionTo: next.to,
      };
    }
    case 'projects':
      return {
        id,
        badge: 'NOVA Portfolio Guide',
        title: 'Document measurable implementation decisions',
        message:
          'Strong project entries record architecture trade-offs, test edge cases you verified, and concrete output metrics—all auto-saved as you type.',
      };
    case 'assessment':
      return {
        id,
        badge: 'NOVA Calibration',
        title: 'Answer honestly—skipping is better than guessing',
        message:
          'Skipped topics go straight into your priority roadmap so Second Bell never skips foundations you still want to build.',
      };
    case 'level_complete':
      return {
        id,
        badge: 'NOVA Milestone Note',
        title: `${lvl?.id ?? 'Level'} verified across all 3 gates`,
        message:
          'Your quiz, hands-on implementation, and boss synthesis are recorded in your XP Ledger and Skill Passport.',
      };
    default:
      return null;
  }
}
