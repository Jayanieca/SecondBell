import { useCallback, useEffect, useState } from 'react';
import {
  isLevelCompleted,
  levels,
  levelsById,
  roles,
} from '../data/loadCurriculum';
import type {
  DiagnosticAttemptRecord,
  DiagnosticDraft,
  DiagnosticStatus,
  LevelTabId,
  PracticalSubmission,
  ProjectDraft,
  ProjectWorkspaceRecord,
  QuizAttemptRecord,
  RoadmapConfig,
  StudentBackground,
  UserPreferences,
  UserProfile,
  XpTransaction,
} from '../types/curriculum';

const STORAGE_KEY = 'secondbell.platform.v2';
const LEGACY_KEY = 'secondbell.design.v1';

export const CHARACTER_ARCHETYPES = [
  {
    id: 0,
    name: 'THE EXPLORER',
    shortName: 'Explorer',
    tagline: 'Curious, adventurous and adaptable.',
    visualDesc: 'Adventurer outfit, trail backpack, sturdy boots and glowing compass.',
    preset: {
      type: 0,
      outfitStyle: 0,
      backpack: 1,
      shoeStyle: 0,
      accessory: 1,
      headphones: 0,
    },
  },
  {
    id: 1,
    name: 'THE CODER',
    shortName: 'Coder',
    tagline: 'Logical, creative and analytical.',
    visualDesc:
      'Futuristic hoodie, studio headphones, tech pack and holographic wrist motif.',
    preset: {
      type: 1,
      outfitStyle: 1,
      backpack: 2,
      shoeStyle: 1,
      accessory: 2,
      headphones: 1,
    },
  },
  {
    id: 2,
    name: 'THE CYBER KNIGHT',
    shortName: 'Cyber Knight',
    tagline: 'Strategic, determined and disciplined.',
    visualDesc:
      'Futuristic protective armour, illuminated patterns, greaves and digital cape.',
    preset: {
      type: 2,
      outfitStyle: 2,
      backpack: 3,
      shoeStyle: 2,
      accessory: 3,
      headphones: 2,
    },
  },
] as const;

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical / Mechatronics Engineering',
  'Other Computing / Engineering',
] as const;

export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th / Final Year',
  'Postgraduate / Diploma',
] as const;

export const BODY_STYLES = ['Balanced', 'Athletic', 'Compact'] as const;
export const SKIN_TONES = [
  'Porcelain',
  'Light',
  'Warm Sand',
  'Golden Brown',
  'Rich Chestnut',
  'Deep Espresso',
] as const;
export const FACE_SHAPES = ['Rounded', 'Oval', 'Angular'] as const;
export const EYE_STYLES = ['Expressive', 'Focused', 'Bright'] as const;
export const EYE_COLOURS = ['Espresso', 'Cyan', 'Emerald', 'Amber', 'Violet'] as const;
export const HAIRSTYLES = ['Swept', 'Curls', 'Long', 'Spiky', 'Bob', 'Braids'] as const;
export const HAIR_COLOURS = [
  'Midnight',
  'Auburn',
  'Gold',
  'Silver',
  'Rose',
  'Mint Tint',
] as const;
export const OUTFIT_STYLES = [
  'Explorer Tunic',
  'Futuristic Hoodie',
  'Cyber Armour',
  'Field Jacket',
] as const;
export const OUTFIT_COLOURS = [
  'Mint',
  'Electric Violet',
  'Solar Coral',
  'Luminous Sky',
  'Obsidian Slate',
  'Starlight Gold',
] as const;
export const SHOE_STYLES = ['Trail Boots', 'Aero Sneakers', 'Cyber Greaves'] as const;
export const GLASSES_OPTIONS = ['None', 'Round Frames', 'Tech Visor'] as const;
export const HEADPHONES_OPTIONS = ['None', 'Studio Over-Ear', 'Cyber Comm'] as const;
export const BACKPACK_OPTIONS = ['None', 'Trail Pack', 'Tech Pack', 'Digital Cape'] as const;
export const ACCESSORY_OPTIONS = [
  'None',
  'Glowing Compass',
  'Holo Wristband',
  'Shoulder Drone',
] as const;

export const WARDROBE_CATALOG = [
  {
    id: 'starter-crest',
    name: 'Level 1 Bell Pin',
    unlockHint: 'Unlocked when forging your character',
    type: 'Badge Motif',
  },
  {
    id: 'clockkeeper-crest',
    name: 'First Bell Aura',
    unlockHint: 'Verify P1 or earn First Bell achievement',
    type: 'Aura Cosmetic',
  },
  {
    id: 'loop-scarf',
    name: 'Loop Legend Mantle',
    unlockHint: 'Verify P3 Loops & defeat Tally keeper',
    type: 'Cloak Cosmetic',
  },
  {
    id: 'array-master-cloak',
    name: 'Array Master Crest',
    unlockHint: 'Verify D1 Array Guardian challenge',
    type: 'Emblem Cosmetic',
  },
  {
    id: 'systems-gear',
    name: 'Systems Scholar Sigil',
    unlockHint: 'Verify Core Systems Kingdom (C1–C7)',
    type: 'Tech Cosmetic',
  },
  {
    id: 'neural-halo',
    name: 'Neural Navigator Halo',
    unlockHint: 'Verify A6 Deep learning boss',
    type: 'Crown Cosmetic',
  },
  {
    id: 'citadel-vanguard',
    name: 'Citadel Vanguard Sash',
    unlockHint: 'Save Capstone evidence or verify I8',
    type: 'Capstone Cosmetic',
  },
  {
    id: 'legend-crown',
    name: 'Second Bell Legend Crest',
    unlockHint: 'Verify all 48 levels (7,300 XP)',
    type: 'Legend Cosmetic',
  },
] as const;

function createPlayerId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SB-${rand}`;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  defaultTimedQuiz: false,
  reducedMotion: false,
  showWorkedSolutionsWarning: true,
};

export const DEFAULT_STUDENT_BACKGROUND: StudentBackground = {
  previousExperience: '',
  familiarLanguages: [],
  projectExperience: '',
  weeklyHours: '',
  internshipTimeline: '',
};

export const DEFAULT_ROADMAP_CONFIG: RoadmapConfig = {
  availabilityPreset: '1_hour_day',
  customWeeklyHours: 7,
  timelinePreset: '8_weeks',
  customTargetDate: '',
  focusPreference: 'gaps_first',
  showOptionalAdvanced: true,
  levelHourOverrides: {},
};

export const DEFAULT_PROFILE: UserProfile = {
  playerId: 'SB-EXPLORER',
  name: 'Explorer',
  nickname: '',
  department: DEPARTMENTS[0],
  yearOfStudy: YEARS_OF_STUDY[1],
  exploringBeforeDeciding: false,
  role: roles[0] ?? 'Web developer',
  studentBackground: { ...DEFAULT_STUDENT_BACKGROUND },
  roadmapConfig: { ...DEFAULT_ROADMAP_CONFIG },
  type: 0,
  bodyStyle: 0,
  skin: 2,
  faceShape: 0,
  eyeStyle: 0,
  eyeColour: 0,
  hair: 0,
  style: 0,
  outfitStyle: 0,
  coat: 0,
  shoeStyle: 0,
  gear: 0,
  glasses: 0,
  headphones: 0,
  backpack: 1,
  accessory: 1,
  wardrobeUnlocked: ['starter-crest'],
  created: false,
  scores: {},
  quizAttempts: {},
  practiceDone: {},
  bossCleared: {},
  xpLedger: [],
  arenaSubmissions: {},
  visitedLessons: [],
  readingProgress: {},
  bookmarks: [],
  personalNotes: {},
  lastSection: {},
  learningFontSize: 'md',
  diagnostics: {},
  diagnosticDraft: null,
  diagnosticHistory: [],
  diagnosticAnsweredQuestionIds: [],
  projectDrafts: {},
  projectWorkspaces: {},
  projectSavedIdeas: [],
  projectShowcasePublic: false,
  favouriteAchievements: [],
  preferences: { ...DEFAULT_PREFERENCES },
  demo: false,
  last: 'P1',
};

export function reconcileXpLedger(profile: UserProfile): XpTransaction[] {
  const existingByLevel = new Map<string, XpTransaction>();
  for (const tx of profile.xpLedger ?? []) {
    if (tx && tx.levelId && tx.status === 'verified' && !existingByLevel.has(tx.levelId)) {
      existingByLevel.set(tx.levelId, tx);
    }
  }

  const nextLedger: XpTransaction[] = [];
  const nowIso = new Date().toISOString();

  for (const level of levels) {
    if (!isLevelCompleted(level.id, profile)) continue;
    const prev = existingByLevel.get(level.id);
    const reason =
      level.id === 'P1' && profile.demo && !(profile.bossCleared.P1 && (profile.practiceDone.P1?.length ?? 0) >= 2)
        ? 'P1 Clockkeeper Demo Verified'
        : `Verified Level Completion · ${level.title}`;

    nextLedger.push({
      id: prev?.id ?? `xp-${level.id}`,
      playerId: profile.playerId || DEFAULT_PROFILE.playerId,
      levelId: level.id,
      reason: prev?.reason ?? reason,
      amount: level.xp,
      timestamp: prev?.timestamp ?? nowIso,
      status: 'verified',
    });
  }

  return nextLedger.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

function computeWardrobeUnlocks(profile: UserProfile): string[] {
  const unlocked = new Set<string>(['starter-crest']);
  if (levels.some((l) => isLevelCompleted(l.id, profile)) || profile.demo) {
    unlocked.add('clockkeeper-crest');
  }
  if (isLevelCompleted('P3', profile)) unlocked.add('loop-scarf');
  if (isLevelCompleted('D1', profile) || (profile.scores?.D1 ?? 0) >= 4) {
    unlocked.add('array-master-cloak');
  }
  if (['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7'].every((id) => isLevelCompleted(id, profile))) {
    unlocked.add('systems-gear');
  }
  if (isLevelCompleted('A6', profile)) unlocked.add('neural-halo');
  if (
    isLevelCompleted('I8', profile) ||
    Object.values(profile.projectDrafts ?? {}).some((d) => Boolean(d?.summary?.trim()))
  ) {
    unlocked.add('citadel-vanguard');
  }
  if (levels.every((l) => isLevelCompleted(l.id, profile))) {
    unlocked.add('legend-crown');
  }
  return [...unlocked];
}

export function sanitizeProfile(raw: Partial<UserProfile> | null | undefined): UserProfile {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROFILE, playerId: createPlayerId() };
  }

  const legacyGear = typeof raw.gear === 'number' ? raw.gear : 0;
  const glasses = typeof raw.glasses === 'number' ? raw.glasses : legacyGear === 1 ? 1 : 0;
  const headphones =
    typeof raw.headphones === 'number' ? raw.headphones : legacyGear === 2 ? 1 : 0;

  const merged: UserProfile = {
    ...DEFAULT_PROFILE,
    ...raw,
    playerId:
      typeof raw.playerId === 'string' && raw.playerId.trim()
        ? raw.playerId.trim()
        : createPlayerId(),
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 24)
        : DEFAULT_PROFILE.name,
    nickname:
      typeof raw.nickname === 'string' ? raw.nickname.trim().slice(0, 18) : '',
    department:
      typeof raw.department === 'string' && raw.department.trim()
        ? raw.department
        : DEFAULT_PROFILE.department,
    yearOfStudy:
      typeof raw.yearOfStudy === 'string' && raw.yearOfStudy.trim()
        ? raw.yearOfStudy
        : DEFAULT_PROFILE.yearOfStudy,
    role:
      typeof raw.role === 'string' && roles.includes(raw.role)
        ? raw.role
        : DEFAULT_PROFILE.role,
    studentBackground: {
      ...DEFAULT_STUDENT_BACKGROUND,
      ...(raw.studentBackground && typeof raw.studentBackground === 'object'
        ? raw.studentBackground
        : {}),
      familiarLanguages: Array.isArray(raw.studentBackground?.familiarLanguages)
        ? [...raw.studentBackground.familiarLanguages]
        : [],
    },
    roadmapConfig: {
      ...DEFAULT_ROADMAP_CONFIG,
      ...(raw.roadmapConfig && typeof raw.roadmapConfig === 'object'
        ? raw.roadmapConfig
        : {}),
      levelHourOverrides:
        raw.roadmapConfig?.levelHourOverrides &&
        typeof raw.roadmapConfig.levelHourOverrides === 'object'
          ? { ...raw.roadmapConfig.levelHourOverrides }
          : {},
    },
    last:
      typeof raw.last === 'string' && Object.hasOwn(levelsById, raw.last)
        ? raw.last
        : DEFAULT_PROFILE.last,
    glasses,
    headphones,
    scores: raw.scores && typeof raw.scores === 'object' ? { ...raw.scores } : {},
    quizAttempts:
      raw.quizAttempts && typeof raw.quizAttempts === 'object'
        ? { ...raw.quizAttempts }
        : {},
    practiceDone:
      raw.practiceDone && typeof raw.practiceDone === 'object' ? { ...raw.practiceDone } : {},
    bossCleared:
      raw.bossCleared && typeof raw.bossCleared === 'object' ? { ...raw.bossCleared } : {},
    xpLedger: Array.isArray(raw.xpLedger) ? [...raw.xpLedger] : [],
    arenaSubmissions:
      raw.arenaSubmissions && typeof raw.arenaSubmissions === 'object'
        ? { ...raw.arenaSubmissions }
        : {},
    visitedLessons: Array.isArray(raw.visitedLessons) ? [...raw.visitedLessons] : [],
    readingProgress:
      raw.readingProgress && typeof raw.readingProgress === 'object'
        ? { ...raw.readingProgress }
        : {},
    bookmarks: Array.isArray(raw.bookmarks) ? [...raw.bookmarks] : [],
    personalNotes:
      raw.personalNotes && typeof raw.personalNotes === 'object'
        ? { ...raw.personalNotes }
        : {},
    lastSection:
      raw.lastSection && typeof raw.lastSection === 'object'
        ? { ...raw.lastSection }
        : {},
    learningFontSize:
      raw.learningFontSize === 'sm' || raw.learningFontSize === 'lg'
        ? raw.learningFontSize
        : 'md',
    diagnostics:
      raw.diagnostics && typeof raw.diagnostics === 'object' ? { ...raw.diagnostics } : {},
    diagnosticDraft:
      raw.diagnosticDraft && typeof raw.diagnosticDraft === 'object'
        ? raw.diagnosticDraft
        : null,
    diagnosticHistory: Array.isArray(raw.diagnosticHistory)
      ? [...raw.diagnosticHistory]
      : [],
    diagnosticAnsweredQuestionIds: Array.isArray(raw.diagnosticAnsweredQuestionIds)
      ? [...raw.diagnosticAnsweredQuestionIds]
      : [],
    projectDrafts:
      raw.projectDrafts && typeof raw.projectDrafts === 'object'
        ? { ...raw.projectDrafts }
        : {},
    projectWorkspaces:
      raw.projectWorkspaces && typeof raw.projectWorkspaces === 'object'
        ? { ...raw.projectWorkspaces }
        : {},
    projectSavedIdeas: Array.isArray(raw.projectSavedIdeas)
      ? [...raw.projectSavedIdeas]
      : [],
    projectShowcasePublic: Boolean(raw.projectShowcasePublic),
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(raw.preferences && typeof raw.preferences === 'object' ? raw.preferences : {}),
    },
  };

  merged.xpLedger = reconcileXpLedger(merged);
  merged.wardrobeUnlocked = computeWardrobeUnlocks(merged);
  return merged;
}

function readInitialProfile(): { profile: UserProfile; memoryOnly: boolean } {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_KEY);
    if (!raw) {
      return {
        profile: { ...DEFAULT_PROFILE, playerId: createPlayerId() },
        memoryOnly: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return { profile: sanitizeProfile(parsed), memoryOnly: false };
  } catch {
    return {
      profile: { ...DEFAULT_PROFILE, playerId: createPlayerId() },
      memoryOnly: true,
    };
  }
}

export function useUserProfile() {
  const [initial] = useState(readInitialProfile);
  const [user, setUser] = useState<UserProfile>(initial.profile);
  const [memoryOnly, setMemoryOnly] = useState<boolean>(initial.memoryOnly);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'reduced-motion',
      Boolean(user.preferences.reducedMotion)
    );
  }, [user.preferences.reducedMotion]);

  const persist = useCallback((next: UserProfile) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setMemoryOnly(false);
    } catch {
      setMemoryOnly(true);
    }
  }, []);

  const updateUser = useCallback(
    (updater: UserProfile | ((prev: UserProfile) => UserProfile)) => {
      setUser((prev) => {
        const rawNext = typeof updater === 'function' ? updater(prev) : updater;
        const next: UserProfile = {
          ...rawNext,
          xpLedger: reconcileXpLedger(rawNext),
          wardrobeUnlocked: computeWardrobeUnlocks(rawNext),
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const recordQuizScore = useCallback(
    (levelId: string, score: number, total = 5) => {
      updateUser((prev) => {
        const attempt: QuizAttemptRecord = {
          score,
          total,
          percentage: Math.round((score / Math.max(1, total)) * 100),
          timestamp: new Date().toISOString(),
        };
        const existingAttempts = prev.quizAttempts[levelId] ?? [];
        return {
          ...prev,
          scores: {
            ...prev.scores,
            [levelId]: Math.max(score, prev.scores[levelId] ?? 0),
          },
          quizAttempts: {
            ...prev.quizAttempts,
            [levelId]: [attempt, ...existingAttempts].slice(0, 20),
          },
        };
      });
    },
    [updateUser]
  );

  const togglePracticeExercise = useCallback(
    (levelId: string, exerciseIdx: number) => {
      updateUser((prev) => {
        const current = prev.practiceDone[levelId] ?? [];
        const exists = current.includes(exerciseIdx);
        const nextList = exists
          ? current.filter((i) => i !== exerciseIdx)
          : [...current, exerciseIdx].sort((a, b) => a - b);
        return {
          ...prev,
          practiceDone: {
            ...prev.practiceDone,
            [levelId]: nextList,
          },
        };
      });
    },
    [updateUser]
  );

  const markPracticePassed = useCallback(
    (levelId: string, exerciseIdx: number) => {
      updateUser((prev) => {
        const current = prev.practiceDone[levelId] ?? [];
        if (current.includes(exerciseIdx)) return prev;
        return {
          ...prev,
          practiceDone: {
            ...prev.practiceDone,
            [levelId]: [...current, exerciseIdx].sort((a, b) => a - b),
          },
        };
      });
    },
    [updateUser]
  );

  const saveArenaSubmission = useCallback(
    (key: string, submission: PracticalSubmission) => {
      updateUser((prev) => ({
        ...prev,
        arenaSubmissions: {
          ...prev.arenaSubmissions,
          [key]: submission,
        },
      }));
    },
    [updateUser]
  );

  const toggleBossCleared = useCallback(
    (levelId: string, cleared: boolean) => {
      updateUser((prev) => ({
        ...prev,
        bossCleared: {
          ...prev.bossCleared,
          [levelId]: cleared,
        },
      }));
    },
    [updateUser]
  );

  const recordDiagnostic = useCallback(
    (levelId: string, status: DiagnosticStatus) => {
      updateUser((prev) => ({
        ...prev,
        diagnostics: {
          ...prev.diagnostics,
          [levelId]: status,
        },
      }));
    },
    [updateUser]
  );

  const saveStudentBackground = useCallback(
    (bg: StudentBackground) => {
      updateUser((prev) => ({
        ...prev,
        studentBackground: {
          ...bg,
          familiarLanguages: [...bg.familiarLanguages],
        },
      }));
    },
    [updateUser]
  );

  const saveDiagnosticDraft = useCallback(
    (draft: DiagnosticDraft | null) => {
      updateUser((prev) => ({
        ...prev,
        diagnosticDraft: draft,
      }));
    },
    [updateUser]
  );

  const submitDiagnosticAttempt = useCallback(
    (attempt: DiagnosticAttemptRecord) => {
      updateUser((prev) => {
        const nextDiagnostics = { ...prev.diagnostics };
        for (const r of attempt.responses) {
          if (r.skipped) {
            if (!nextDiagnostics[r.levelId]) {
              nextDiagnostics[r.levelId] = 'skipped';
            }
          } else {
            nextDiagnostics[r.levelId] = r.correct ? 'correct' : 'needs_practice';
          }
        }
        const seenIds = new Set(prev.diagnosticAnsweredQuestionIds ?? []);
        for (const r of attempt.responses) {
          if (!r.skipped) seenIds.add(r.questionId);
        }

        return {
          ...prev,
          role: attempt.role,
          diagnostics: nextDiagnostics,
          diagnosticDraft: null,
          diagnosticHistory: [attempt, ...(prev.diagnosticHistory ?? [])].slice(0, 25),
          diagnosticAnsweredQuestionIds: [...seenIds],
        };
      });
    },
    [updateUser]
  );

  const saveProjectDraft = useCallback(
    (role: string, draft: ProjectDraft) => {
      updateUser((prev) => ({
        ...prev,
        projectDrafts: {
          ...prev.projectDrafts,
          [role]: draft,
        },
      }));
    },
    [updateUser]
  );

  const setLastVisitedLesson = useCallback(
    (levelId: string) => {
      updateUser((prev) => {
        const alreadyVisited = prev.visitedLessons.includes(levelId);
        if (prev.last === levelId && alreadyVisited) return prev;
        return {
          ...prev,
          last: levelId,
          visitedLessons: alreadyVisited
            ? prev.visitedLessons
            : [...prev.visitedLessons, levelId],
        };
      });
    },
    [updateUser]
  );

  const updateReadingProgress = useCallback(
    (levelId: string, pct: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      updateUser((prev) => {
        const current = prev.readingProgress[levelId] ?? 0;
        if (clamped <= current) return prev;
        return {
          ...prev,
          readingProgress: {
            ...prev.readingProgress,
            [levelId]: clamped,
          },
        };
      });
    },
    [updateUser]
  );

  const toggleBookmark = useCallback(
    (levelId: string) => {
      updateUser((prev) => {
        const exists = prev.bookmarks.includes(levelId);
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((id) => id !== levelId)
            : [...prev.bookmarks, levelId],
        };
      });
    },
    [updateUser]
  );

  const savePersonalNote = useCallback(
    (levelId: string, note: string) => {
      updateUser((prev) => ({
        ...prev,
        personalNotes: {
          ...prev.personalNotes,
          [levelId]: note,
        },
      }));
    },
    [updateUser]
  );

  const setLastSection = useCallback(
    (levelId: string, tab: LevelTabId) => {
      updateUser((prev) => {
        if (prev.lastSection[levelId] === tab) return prev;
        return {
          ...prev,
          lastSection: {
            ...prev.lastSection,
            [levelId]: tab,
          },
        };
      });
    },
    [updateUser]
  );

  const setLearningFontSize = useCallback(
    (size: 'sm' | 'md' | 'lg') => {
      updateUser((prev) => ({
        ...prev,
        learningFontSize: size,
      }));
    },
    [updateUser]
  );

  const markDemoCleared = useCallback(() => {
    updateUser((prev) => (prev.demo ? prev : { ...prev, demo: true }));
  }, [updateUser]);

  const resetProgress = useCallback(() => {
    const fresh: UserProfile = {
      ...DEFAULT_PROFILE,
      playerId: createPlayerId(),
      preferences: { ...user.preferences },
    };
    updateUser(fresh);
  }, [updateUser, user.preferences]);

  const importProfile = useCallback(
    (raw: Partial<UserProfile>) => {
      updateUser(sanitizeProfile(raw));
    },
    [updateUser]
  );

  const updateRoadmapConfig = useCallback(
    (patch: Partial<RoadmapConfig>) => {
      updateUser((prev) => ({
        ...prev,
        roadmapConfig: {
          ...prev.roadmapConfig,
          ...patch,
          levelHourOverrides: patch.levelHourOverrides
            ? { ...patch.levelHourOverrides }
            : prev.roadmapConfig.levelHourOverrides,
        },
      }));
    },
    [updateUser]
  );

  const updateLevelHourEstimate = useCallback(
    (levelId: string, hours: number) => {
      const clamped = Math.max(0.5, Math.min(40, Math.round(hours * 2) / 2));
      updateUser((prev) => ({
        ...prev,
        roadmapConfig: {
          ...prev.roadmapConfig,
          levelHourOverrides: {
            ...prev.roadmapConfig.levelHourOverrides,
            [levelId]: clamped,
          },
        },
      }));
    },
    [updateUser]
  );

  const resetLevelHourEstimates = useCallback(() => {
    updateUser((prev) => ({
      ...prev,
      roadmapConfig: {
        ...prev.roadmapConfig,
        levelHourOverrides: {},
      },
    }));
  }, [updateUser]);

  const saveProjectWorkspace = useCallback(
    (projectId: string, record: ProjectWorkspaceRecord) => {
      updateUser((prev) => ({
        ...prev,
        projectWorkspaces: {
          ...prev.projectWorkspaces,
          [projectId]: record,
        },
      }));
    },
    [updateUser]
  );

  const toggleSavedIdea = useCallback(
    (projectId: string) => {
      updateUser((prev) => {
        const ideas = prev.projectSavedIdeas ?? [];
        const exists = ideas.includes(projectId);
        return {
          ...prev,
          projectSavedIdeas: exists ? ideas.filter((id) => id !== projectId) : [...ideas, projectId],
        };
      });
    },
    [updateUser]
  );

  const setProjectShowcasePublic = useCallback(
    (isPublic: boolean) => {
      updateUser((prev) => ({ ...prev, projectShowcasePublic: isPublic }));
    },
    [updateUser]
  );

  const toggleFavouriteAchievement = useCallback(
    (achievementId: string) => {
      updateUser((prev) => {
        const favs = prev.favouriteAchievements ?? [];
        const exists = favs.includes(achievementId);
        const updated = exists ? favs.filter((id) => id !== achievementId) : [...favs, achievementId].slice(0, 5);
        return { ...prev, favouriteAchievements: updated };
      });
    },
    [updateUser]
  );

  return {
    user,
    memoryOnly,
    updateUser,
    recordQuizScore,
    togglePracticeExercise,
    markPracticePassed,
    saveArenaSubmission,
    toggleBossCleared,
    recordDiagnostic,
    saveStudentBackground,
    saveDiagnosticDraft,
    submitDiagnosticAttempt,
    saveProjectDraft,
    setLastVisitedLesson,
    updateReadingProgress,
    toggleBookmark,
    savePersonalNote,
    setLastSection,
    setLearningFontSize,
    markDemoCleared,
    resetProgress,
    importProfile,
    updateRoadmapConfig,
    updateLevelHourEstimate,
    resetLevelHourEstimates,
    saveProjectWorkspace,
    toggleSavedIdea,
    setProjectShowcasePublic,
    toggleFavouriteAchievement,
  };
}
