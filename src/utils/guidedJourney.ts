import {
  getEarnedXp,
  getNextEligibleQuest,
  getRoute,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
} from '../data/loadCurriculum';
import type { LevelTabId, UserProfile } from '../types/curriculum';

export interface GuidedAction {
  stageLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  to: string;
  secondaryCta?: { label: string; to: string };
}

export function getQuestStageTarget(
  levelId: string,
  user: UserProfile
): {
  stage: 'learn' | 'quiz' | 'practice' | 'boss' | 'next';
  label: string;
  to: string;
  tab?: LevelTabId;
} {
  const quizOk = hasPassedQuiz(levelId, user);
  const practiceOk = hasCompletedPractice(levelId, user);
  const bossOk = Boolean(user.bossCleared[levelId]);

  if (!user.visitedLessons.includes(levelId)) {
    return {
      stage: 'learn',
      label: `Study ${levelId}`,
      to: `/quest/${levelId}`,
      tab: 'learn',
    };
  }
  if (!quizOk) {
    return {
      stage: 'quiz',
      label: `Take ${levelId} Knowledge Quest`,
      to: `/quest/${levelId}`,
      tab: 'quiz',
    };
  }
  if (!practiceOk) {
    return {
      stage: 'practice',
      label: `Solve ${levelId} Practice Arena`,
      to: `/arena/${levelId}`,
      tab: 'practice',
    };
  }
  if (!bossOk) {
    return {
      stage: 'boss',
      label: `Challenge ${levelId} Boss`,
      to: `/boss/${levelId}`,
      tab: 'boss',
    };
  }

  const nextId = getNextEligibleQuest(user);
  const nextLvl = levelsById[nextId];
  return {
    stage: 'next',
    label: nextLvl ? `Continue to ${nextId}: ${nextLvl.title}` : 'View World Atlas',
    to: nextLvl ? `/quest/${nextId}` : '/worlds',
  };
}

export function getGuidedJourneyAction(user: UserProfile): GuidedAction {
  const earnedXp = getEarnedXp(user);
  const nextId = getNextEligibleQuest(user);
  const activeId =
    user.last && levelsById[user.last] && !isLevelCompleted(user.last, user)
      ? user.last
      : nextId;
  const activeLevel = levelsById[activeId] ?? levelsById['P1'];
  const route = getRoute(user.role);

  // First-time explorer
  if (!user.created) {
    return {
      stageLabel: 'Step 1 of Onboarding',
      title: 'Create your explorer & choose a career path',
      description:
        'Customise your character, select one of six engineering tracks, and unlock your guided roadmap.',
      ctaLabel: 'Create Your Character',
      to: '/character',
      secondaryCta: { label: 'Explore Skill Worlds', to: '/worlds' },
    };
  }

  // Created profile, no assessment or verified progress yet
  if (
    (user.diagnosticHistory?.length ?? 0) === 0 &&
    earnedXp === 0 &&
    Object.keys(user.scores ?? {}).length === 0
  ) {
    return {
      stageLabel: 'Recommended Next Step',
      title: 'Assess your baseline or begin your first quest',
      description: `Your ${user.role} track is active (${route.sequence.length} levels). Take a quick diagnostic to spot skill gaps or start directly with ${activeId}.`,
      ctaLabel: 'Take Skill Assessment',
      to: '/assessment',
      secondaryCta: { label: `Start ${activeId}: ${activeLevel?.title ?? 'Quest'}`, to: `/quest/${activeId}` },
    };
  }

  // Assessed, hasn't viewed roadmap/started active quest yet
  if (
    (user.diagnosticHistory?.length ?? 0) > 0 &&
    earnedXp === 0 &&
    Object.keys(user.scores ?? {}).length === 0
  ) {
    return {
      stageLabel: 'Baseline Assessed',
      title: 'Review your skill gaps & personalised roadmap',
      description: `Your diagnostic results are ready. Inspect priority gaps or begin ${activeId}: ${activeLevel?.title ?? ''}.`,
      ctaLabel: 'View Skill Gaps & Roadmap',
      to: '/gaps',
      secondaryCta: { label: `Start ${activeId}`, to: `/quest/${activeId}` },
    };
  }

  // Returning learner inside an active quest progression
  const stage = getQuestStageTarget(activeId, user);
  return {
    stageLabel: `Active Quest · ${activeId}`,
    title: activeLevel ? `${activeLevel.id}: ${activeLevel.title}` : 'Continue your journey',
    description: activeLevel?.objective ?? 'Pick up directly from your current learning stage.',
    ctaLabel: stage.label,
    to: stage.to,
    secondaryCta: { label: 'View Roadmap', to: '/roadmap' },
  };
}
