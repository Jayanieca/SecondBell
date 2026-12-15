import { getRoute, isLevelCompleted, levelsById } from '../data/loadCurriculum';
import type { LevelTabId, UserProfile } from '../types/curriculum';
import { getQuestResumeStage, resolveNextAction } from './journeyEngine';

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
  if (!isLevelCompleted(levelId, user)) {
    const resume = getQuestResumeStage(levelId, user);
    return {
      stage: resume.stage,
      label: resume.label,
      to: resume.to,
      tab: resume.tab,
    };
  }

  const next = resolveNextAction(user);
  return {
    stage: 'next',
    label: next.label,
    to: next.to,
  };
}

export function getGuidedJourneyAction(user: UserProfile): GuidedAction {
  const resolved = resolveNextAction(user);
  const route = getRoute(user.role);
  const activeLevel = resolved.levelId ? levelsById[resolved.levelId] : undefined;

  if (!user.created) {
    return {
      stageLabel: resolved.stageLabel,
      title: user.onboardingState?.started
        ? 'Resume setting up your Second Bell explorer'
        : 'Create your explorer & choose a career path',
      description: resolved.subtitle,
      ctaLabel: resolved.label,
      to: resolved.to,
      secondaryCta: { label: 'Explore Skill Worlds', to: '/worlds' },
    };
  }

  return {
    stageLabel: resolved.stageLabel,
    title: activeLevel ? `${activeLevel.id}: ${activeLevel.title}` : resolved.label,
    description:
      resolved.subtitle ||
      `Active track: ${user.role} (${route.sequence.length} core levels).`,
    ctaLabel: resolved.label,
    to: resolved.to,
    secondaryCta:
      resolved.stage === 'assessment'
        ? { label: 'Explore Skill Worlds', to: '/worlds' }
        : { label: 'View Full Roadmap', to: '/roadmap' },
  };
}
