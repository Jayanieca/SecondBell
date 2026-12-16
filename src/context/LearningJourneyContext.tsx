import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type {
  ArenaDraft,
  OnboardingState,
  QuizDraft,
  UserProfile,
} from '../types/curriculum';
import { resolveNextAction, type ResolvedNextAction } from '../utils/journeyEngine';

export interface LearningJourneyContextValue {
  user: UserProfile;
  authReady: boolean;
  nextAction: ResolvedNextAction;
  celebrating: boolean;
  setCelebrating: (value: boolean) => void;
  updateOnboardingState: (patch: Partial<OnboardingState>) => void;
  saveQuizDraft: (levelId: string, draft: QuizDraft | null) => void;
  clearQuizDraft: (levelId: string) => void;
  saveArenaDraft: (key: string, draft: ArenaDraft | null) => void;
  incrementArenaFailure: (
    key: string,
    errorMessage: string,
    code: string,
    language: string
  ) => void;
  setLearningSectionProgress: (levelId: string, sectionIdx: number) => void;
  dismissNovaTip: (tipId: string) => void;
  markCelebrationSeen: (celebrationKey: string) => void;
  setInterfaceModeOverride: (override: 'auto' | 'focus' | 'standard') => void;
}

const LearningJourneyContext = createContext<LearningJourneyContextValue | null>(null);

interface LearningJourneyProviderProps {
  user: UserProfile;
  authReady: boolean;
  updateOnboardingState: (patch: Partial<OnboardingState>) => void;
  saveQuizDraft: (levelId: string, draft: QuizDraft | null) => void;
  clearQuizDraft: (levelId: string) => void;
  saveArenaDraft: (key: string, draft: ArenaDraft | null) => void;
  incrementArenaFailure: (
    key: string,
    errorMessage: string,
    code: string,
    language: string
  ) => void;
  setLearningSectionProgress: (levelId: string, sectionIdx: number) => void;
  dismissNovaTip: (tipId: string) => void;
  markCelebrationSeen: (celebrationKey: string) => void;
  setInterfaceModeOverride: (override: 'auto' | 'focus' | 'standard') => void;
  children: ReactNode;
}

export function LearningJourneyProvider({
  user,
  authReady,
  updateOnboardingState,
  saveQuizDraft,
  clearQuizDraft,
  saveArenaDraft,
  incrementArenaFailure,
  setLearningSectionProgress,
  dismissNovaTip,
  markCelebrationSeen,
  setInterfaceModeOverride,
  children,
}: LearningJourneyProviderProps) {
  const [celebrating, setCelebrating] = useState(false);

  const nextAction = useMemo(() => resolveNextAction(user), [user]);

  const value = useMemo<LearningJourneyContextValue>(
    () => ({
      user,
      authReady,
      nextAction,
      celebrating,
      setCelebrating,
      updateOnboardingState,
      saveQuizDraft,
      clearQuizDraft,
      saveArenaDraft,
      incrementArenaFailure,
      setLearningSectionProgress,
      dismissNovaTip,
      markCelebrationSeen,
      setInterfaceModeOverride,
    }),
    [
      user,
      authReady,
      nextAction,
      celebrating,
      updateOnboardingState,
      saveQuizDraft,
      clearQuizDraft,
      saveArenaDraft,
      incrementArenaFailure,
      setLearningSectionProgress,
      dismissNovaTip,
      markCelebrationSeen,
      setInterfaceModeOverride,
    ]
  );

  return (
    <LearningJourneyContext.Provider value={value}>
      {children}
    </LearningJourneyContext.Provider>
  );
}

export function useLearningJourney(): LearningJourneyContextValue {
  const ctx = useContext(LearningJourneyContext);
  if (!ctx) {
    throw new Error('useLearningJourney must be used within a LearningJourneyProvider');
  }
  return ctx;
}
