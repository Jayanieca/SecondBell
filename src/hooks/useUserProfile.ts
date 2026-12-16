import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  isLevelCompleted,
  levels,
  levelsById,
  roles,
} from '../data/loadCurriculum';
import type {
  ArenaDraft,
  DiagnosticAttemptRecord,
  DiagnosticDraft,
  DiagnosticStatus,
  LevelTabId,
  OnboardingState,
  PracticalSubmission,
  ProjectDraft,
  ProjectWorkspaceRecord,
  QuizAttemptRecord,
  QuizDraft,
  RoadmapConfig,
  StudentBackground,
  UserPreferences,
  UserProfile,
  XpTransaction,
} from '../types/curriculum';
import {
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  onAuthStateChanged,
  signOut,
  OperationType,
  logFirestoreError,
  testFirestoreConnection,
  type User,
} from '../utils/firebase';
import {
  compactDefinedArray,
  preservePositionalArray,
  serializeForFirestore,
} from '../utils/firestoreSerialize';

const STORAGE_KEY = 'secondbell.platform.v2';
const LEGACY_KEY = 'secondbell.design.v1';
const getUserKey = (uid: string) => `secondbell.user.${uid}`;

export type CloudSyncStatus = 'synced' | 'saving' | 'offline' | 'guest';

export interface AuthSyncOptions {
  mode?: 'login' | 'register';
  importGuestData?: boolean;
  displayName?: string;
}

export interface AuthSyncOutcome {
  profile: UserProfile;
  synced: boolean;
  error?: string;
}

export const CHARACTER_ARCHETYPES = [
  {
    id: 0,
    name: 'THE EXPLORER',
    shortName: 'Explorer',
    tagline: 'Curious, adaptable and adventurous.',
    personality: 'Curious, adaptable and adventurous.',
    visualDesc:
      'Adventure jacket, utility belt, exploration backpack, hiking boots, wrist device and glowing compass with emerald, warm leather and gold accents.',
    idleFlavor: 'Gentle breathing, horizon scanning and compass calibration.',
    accent: '#64F4C3',
    secondaryAccent: '#D97706',
    preset: {
      type: 0,
      outfitStyle: 0,
      coat: 0,
      secondaryColor: 5,
      shoeColor: 2,
      glowColor: 0,
      backpack: 1,
      shoeStyle: 0,
      accessory: 1,
      headphones: 0,
      watch: 1,
      cape: 0,
      companion: 0,
      holoDisplay: 0,
    },
  },
  {
    id: 1,
    name: 'THE CODER',
    shortName: 'Coder',
    tagline: 'Creative, analytical and logical.',
    personality: 'Creative, analytical and logical.',
    visualDesc:
      'Futuristic oversized tech hoodie, layered streetwear, studio headphones, LED sneakers, digital wristband and floating holographic coding interface.',
    idleFlavor: 'Relaxed breathing, subtle hand gestures and holographic display pulses.',
    accent: '#22D3EE',
    secondaryAccent: '#8B5CF6',
    preset: {
      type: 1,
      outfitStyle: 1,
      coat: 3,
      secondaryColor: 1,
      shoeColor: 4,
      glowColor: 1,
      backpack: 2,
      shoeStyle: 1,
      accessory: 2,
      headphones: 1,
      watch: 1,
      cape: 0,
      companion: 0,
      holoDisplay: 1,
    },
  },
  {
    id: 2,
    name: 'THE CYBER KNIGHT',
    shortName: 'Cyber Knight',
    tagline: 'Determined, strategic and disciplined.',
    personality: 'Determined, strategic and disciplined.',
    visualDesc:
      'Futuristic protective armour, metallic plating, glowing circuit seams, digital shield, flowing technological cape with silver, navy and electric-blue accents.',
    idleFlavor: 'Confident standing posture, subtle cape movement and pulsing circuit rim.',
    accent: '#38BDF8',
    secondaryAccent: '#94A3B8',
    preset: {
      type: 2,
      outfitStyle: 2,
      coat: 4,
      secondaryColor: 3,
      shoeColor: 4,
      glowColor: 3,
      backpack: 0,
      shoeStyle: 2,
      accessory: 3,
      headphones: 2,
      watch: 2,
      cape: 1,
      companion: 1,
      holoDisplay: 2,
    },
  },
] as const;

export const DEPARTMENTS = [
  'Computer Science and Engineering',
  'Information Technology',
  'Artificial Intelligence and Data Science',
  'Artificial Intelligence and Machine Learning',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Electronics and Instrumentation Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'BCA',
  'MCA',
  'B.Sc Computer Science',
  'Other',
  'Prefer not to specify',
] as const;

export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th / Final Year',
  'Postgraduate / Diploma',
] as const;

export const LEARNING_STYLES = [
  'Visual & Interactive',
  'Hands-On Coding',
  'Structured Reading',
  'Project-Based',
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
export const EYEBROW_STYLES = ['Natural', 'Arched', 'Sharp', 'Thick'] as const;
export const EXPRESSIONS = ['Confident Smile', 'Warm Grin', 'Focused', 'Curious'] as const;
export const FACIAL_HAIR_OPTIONS = ['None', 'Light Stubble', 'Short Beard', 'Goatee'] as const;

export const HAIRSTYLES = [
  'Short Straight',
  'Curly',
  'Long Straight',
  'Textured Short',
  'Wavy',
  'Braided',
  'Layered',
  'Ponytail',
  'High Bun',
  'Side-Parted',
] as const;

export const HAIR_COLOURS = [
  'Black',
  'Auburn',
  'Blonde',
  'Silver',
  'Light Brown',
  'Blue',
  'Dark Brown',
  'Violet',
] as const;

export const OUTFIT_STYLES = [
  'Adventure Jacket',
  'Futuristic Hoodie',
  'Fantasy-Tech Armour',
  'Technical Utility',
  'Casual College Outfit',
  'Professional Blazer',
] as const;

export const OUTFIT_COLOURS = [
  'Mint',
  'Electric Violet',
  'Solar Coral',
  'Luminous Sky',
  'Obsidian Slate',
  'Starlight Gold',
] as const;

export const SHOE_STYLES = [
  'Adventure Boots',
  'Sneakers',
  'Futuristic Shoes',
  'Technical Boots',
  'Casual Shoes',
] as const;

export const GLASSES_OPTIONS = [
  'None',
  'Round Frames',
  'Tech Visor',
  'Rectangular Frames',
] as const;

export const HEADPHONES_OPTIONS = ['None', 'Studio Over-Ear', 'Cyber Comm'] as const;
export const HAT_OPTIONS = ['None', 'Tech Cap', 'Explorer Cap'] as const;
export const BACKPACK_OPTIONS = ['None', 'Trail Pack', 'Tech Pack', 'Utility Sling'] as const;
export const WATCH_OPTIONS = ['None', 'Digital Watch', 'Chrono Wrist HUD'] as const;
export const CAPE_OPTIONS = ['None', 'Cyber Cape', 'Champion Mantle'] as const;
export const COMPANION_OPTIONS = ['None', 'Orbit Drone', 'Neural Companion'] as const;
export const HOLO_DISPLAY_OPTIONS = ['None', 'Holo Code Display', 'Digital Shield'] as const;
export const PIN_OPTIONS = ['None', 'Bell Crest Pin', 'Vanguard Emblem'] as const;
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
    world: 'Character Studio',
    slot: 'Achievement Pin',
    type: 'Badge Motif',
    patch: { achievementPin: 1 },
  },
  {
    id: 'clockkeeper-crest',
    name: 'First Bell Aura',
    unlockHint: 'Verify P1 or earn the First Bell achievement',
    world: 'Programming Forest',
    slot: 'Glow Aura',
    type: 'Aura Cosmetic',
    patch: { glowColor: 0, achievementPin: 1 },
  },
  {
    id: 'loop-scarf',
    name: 'Enchanted Green Explorer Jacket',
    unlockHint: 'Verify P3 Loops or clear Programming Forest foundations',
    world: 'Programming Forest',
    slot: 'Unlockable Outfit',
    type: 'Forest Jacket',
    patch: { outfitStyle: 0, coat: 0, secondaryColor: 5, accessory: 1 },
  },
  {
    id: 'array-master-cloak',
    name: 'Crystal Blue Prism Accessory',
    unlockHint: 'Verify D1 Array Guardian in DSA Mountains',
    world: 'DSA Mountains',
    slot: 'Unlockable Accessory',
    type: 'Crystal Relic',
    patch: { glowColor: 3, holoDisplay: 2 },
  },
  {
    id: 'systems-gear',
    name: 'Mechanical Digital Wrist Device',
    unlockHint: 'Verify all Core Systems Kingdom levels (C1–C7)',
    world: 'Core Systems Kingdom',
    slot: 'Wrist Device',
    type: 'Tech Cosmetic',
    patch: { watch: 2, glowColor: 1 },
  },
  {
    id: 'builder-hoodie',
    name: 'Neon Developer Hoodie',
    unlockHint: 'Verify Software Builder City capstone S8',
    world: 'Software Builder City',
    slot: 'Unlockable Outfit',
    type: 'Neon Hoodie',
    patch: { outfitStyle: 1, coat: 1, glowColor: 0, holoDisplay: 1 },
  },
  {
    id: 'neural-halo',
    name: 'Floating Neural Companion',
    unlockHint: 'Verify A6 Deep Learning in the AI Dimension',
    world: 'AI Dimension',
    slot: 'Floating Companion',
    type: 'Companion Cosmetic',
    patch: { companion: 2, glowColor: 1 },
  },
  {
    id: 'citadel-vanguard',
    name: 'Golden Champion Cape',
    unlockHint: 'Verify Internship Citadel I8 or save Capstone evidence',
    world: 'Internship Citadel',
    slot: 'Unlockable Cape',
    type: 'Champion Cape',
    patch: { cape: 2, secondaryColor: 5, achievementPin: 2 },
  },
  {
    id: 'legend-crown',
    name: 'Second Bell Legend Regalia',
    unlockHint: 'Verify all 48 levels (7,300 XP)',
    world: 'All 6 Worlds',
    slot: 'Legend Set',
    type: 'Legend Cosmetic',
    patch: { cape: 2, companion: 2, glowColor: 5, achievementPin: 2 },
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
  instantTravel: false,
  lowPerformanceMode: false,
  interfaceModeOverride: 'auto',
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
  learningStyle: LEARNING_STYLES[1],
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
  eyebrowStyle: 0,
  expression: 0,
  facialHair: 0,
  hair: 0,
  style: 0,
  outfitStyle: 0,
  coat: 0,
  secondaryColor: 5,
  shoeColor: 2,
  glowColor: 0,
  shoeStyle: 0,
  gear: 0,
  glasses: 0,
  headphones: 0,
  hat: 0,
  backpack: 1,
  watch: 1,
  cape: 0,
  companion: 0,
  holoDisplay: 0,
  achievementPin: 1,
  accessory: 1,
  wardrobeUnlocked: ['starter-crest'],
  equippedWardrobeId: null,
  wardrobeFavourites: [],
  created: false,
  onboardingState: {
    started: false,
    currentStep: 1,
    novaWelcomeSeen: false,
    updatedAt: '',
  },
  scores: {},
  quizAttempts: {},
  quizDrafts: {},
  practiceDone: {},
  arenaDrafts: {},
  bossCleared: {},
  xpLedger: [],
  arenaSubmissions: {},
  visitedLessons: [],
  readingProgress: {},
  learningSectionProgress: {},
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
  dismissedNovaTips: [],
  seenCelebrations: [],
  lastActiveAt: '',
  preferences: { ...DEFAULT_PREFERENCES },
  mapState: {
    currentWorldIndex: 0,
    currentLevelId: 'P1',
    lastValidLocation: 'P1',
    preferredView: 'map',
    novaCompanionMinimised: false,
  },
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
  if (isLevelCompleted('S8', profile)) {
    unlocked.add('builder-hoodie');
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

export const cleanForFirestore = serializeForFirestore;

export function sanitizeProfile(raw: Partial<UserProfile> | null | undefined): UserProfile {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROFILE, playerId: createPlayerId() };
  }

  const legacyGear = typeof raw.gear === 'number' ? raw.gear : 0;
  const glasses = typeof raw.glasses === 'number' ? raw.glasses : legacyGear === 1 ? 1 : 0;
  const headphones =
    typeof raw.headphones === 'number' ? raw.headphones : legacyGear === 2 ? 1 : 0;

  const cleanUid = typeof raw.uid === 'string' && raw.uid.trim() ? raw.uid.trim() : undefined;
  const cleanEmail = typeof raw.email === 'string' && raw.email.trim() ? raw.email.trim() : undefined;
  const cleanUpdatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt.trim() ? raw.updatedAt.trim() : undefined;

  const rawChoice = raw.onboardingState?.novaWelcomeChoice;
  const validWelcomeChoice =
    rawChoice === 'assessment' || rawChoice === 'explore' ? rawChoice : undefined;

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
      familiarLanguages: compactDefinedArray(raw.studentBackground?.familiarLanguages).filter(
        (v): v is string => typeof v === 'string'
      ),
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
        ? Object.fromEntries(
            Object.entries(raw.quizAttempts).map(([k, list]) => [
              k,
              compactDefinedArray(Array.isArray(list) ? list : []),
            ])
          )
        : {},
    practiceDone:
      raw.practiceDone && typeof raw.practiceDone === 'object'
        ? Object.fromEntries(
            Object.entries(raw.practiceDone).map(([k, list]) => [
              k,
              compactDefinedArray(Array.isArray(list) ? list : []).filter(
                (idx): idx is number => typeof idx === 'number' && Number.isFinite(idx)
              ),
            ])
          )
        : {},
    bossCleared:
      raw.bossCleared && typeof raw.bossCleared === 'object' ? { ...raw.bossCleared } : {},
    xpLedger: compactDefinedArray(Array.isArray(raw.xpLedger) ? raw.xpLedger : []),
    arenaSubmissions:
      raw.arenaSubmissions && typeof raw.arenaSubmissions === 'object'
        ? Object.fromEntries(
            Object.entries(raw.arenaSubmissions).map(([k, sub]) => [
              k,
              sub && typeof sub === 'object'
                ? {
                    ...sub,
                    ...(Array.isArray(sub.checklist)
                      ? {
                          checklist: preservePositionalArray(sub.checklist, false).map((v) =>
                            Boolean(v)
                          ),
                        }
                      : {}),
                  }
                : sub,
            ])
          )
        : {},
    visitedLessons: compactDefinedArray(raw.visitedLessons).filter(
      (v): v is string => typeof v === 'string'
    ),
    readingProgress:
      raw.readingProgress && typeof raw.readingProgress === 'object'
        ? { ...raw.readingProgress }
        : {},
    bookmarks: compactDefinedArray(raw.bookmarks).filter(
      (v): v is string => typeof v === 'string'
    ),
    onboardingState:
      raw.onboardingState && typeof raw.onboardingState === 'object'
        ? {
            started: Boolean(raw.onboardingState.started),
            currentStep:
              typeof raw.onboardingState.currentStep === 'number'
                ? Math.max(1, Math.min(5, raw.onboardingState.currentStep))
                : 1,
            novaWelcomeSeen: Boolean(raw.onboardingState.novaWelcomeSeen),
            ...(validWelcomeChoice ? { novaWelcomeChoice: validWelcomeChoice } : {}),
            updatedAt:
              typeof raw.onboardingState.updatedAt === 'string'
                ? raw.onboardingState.updatedAt
                : '',
          }
        : { ...DEFAULT_PROFILE.onboardingState! },
    quizDrafts:
      raw.quizDrafts && typeof raw.quizDrafts === 'object' ? { ...raw.quizDrafts } : {},
    arenaDrafts:
      raw.arenaDrafts && typeof raw.arenaDrafts === 'object'
        ? Object.fromEntries(
            Object.entries(raw.arenaDrafts).map(([k, draft]) => [
              k,
              draft && typeof draft === 'object'
                ? {
                    ...draft,
                    ...(Array.isArray(draft.checklist)
                      ? {
                          checklist: preservePositionalArray(draft.checklist, false).map((v) =>
                            Boolean(v)
                          ),
                        }
                      : {}),
                  }
                : draft,
            ])
          )
        : {},
    learningSectionProgress:
      raw.learningSectionProgress && typeof raw.learningSectionProgress === 'object'
        ? { ...raw.learningSectionProgress }
        : {},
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
        ? {
            ...raw.diagnosticDraft,
            questionIds: compactDefinedArray(raw.diagnosticDraft.questionIds),
            practicalIds: compactDefinedArray(raw.diagnosticDraft.practicalIds),
            skippedIds: compactDefinedArray(raw.diagnosticDraft.skippedIds),
            flaggedIds: compactDefinedArray(raw.diagnosticDraft.flaggedIds),
          }
        : null,
    diagnosticHistory: Array.isArray(raw.diagnosticHistory)
      ? compactDefinedArray(raw.diagnosticHistory).map((attempt) => ({
          ...attempt,
          responses: serializeForFirestore(attempt.responses ?? [], {
            arrayUndefinedPolicy: 'null',
          }),
          practicalResults: serializeForFirestore(attempt.practicalResults ?? [], {
            arrayUndefinedPolicy: 'null',
          }),
        }))
      : [],
    diagnosticAnsweredQuestionIds: compactDefinedArray(raw.diagnosticAnsweredQuestionIds).filter(
      (v): v is string => typeof v === 'string'
    ),
    projectDrafts:
      raw.projectDrafts && typeof raw.projectDrafts === 'object'
        ? { ...raw.projectDrafts }
        : {},
    projectWorkspaces:
      raw.projectWorkspaces && typeof raw.projectWorkspaces === 'object'
        ? Object.fromEntries(
            Object.entries(raw.projectWorkspaces).map(([k, ws]) => [
              k,
              ws && typeof ws === 'object'
                ? {
                    ...ws,
                    completedMilestones: compactDefinedArray(ws.completedMilestones),
                    screenshots: compactDefinedArray(ws.screenshots),
                    ...(Array.isArray(ws.supportingLinks)
                      ? { supportingLinks: compactDefinedArray(ws.supportingLinks) }
                      : {}),
                  }
                : ws,
            ])
          )
        : {},
    projectSavedIdeas: compactDefinedArray(raw.projectSavedIdeas).filter(
      (v): v is string => typeof v === 'string'
    ),
    projectShowcasePublic: Boolean(raw.projectShowcasePublic),
    wardrobeFavourites: compactDefinedArray(raw.wardrobeFavourites).filter(
      (v): v is string => typeof v === 'string'
    ),
    dismissedNovaTips: compactDefinedArray(raw.dismissedNovaTips).filter(
      (v): v is string => typeof v === 'string'
    ),
    seenCelebrations: compactDefinedArray(raw.seenCelebrations).filter(
      (v): v is string => typeof v === 'string'
    ),
    lastActiveAt: typeof raw.lastActiveAt === 'string' ? raw.lastActiveAt : '',
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(raw.preferences && typeof raw.preferences === 'object' ? raw.preferences : {}),
      interfaceModeOverride:
        raw.preferences?.interfaceModeOverride === 'focus' ||
        raw.preferences?.interfaceModeOverride === 'standard'
          ? raw.preferences.interfaceModeOverride
          : 'auto',
    },
    mapState: {
      currentWorldIndex:
        typeof raw.mapState?.currentWorldIndex === 'number' &&
        raw.mapState.currentWorldIndex >= 0 &&
        raw.mapState.currentWorldIndex < 6
          ? raw.mapState.currentWorldIndex
          : 0,
      currentLevelId:
        typeof raw.mapState?.currentLevelId === 'string' &&
        Object.hasOwn(levelsById, raw.mapState.currentLevelId)
          ? raw.mapState.currentLevelId
          : typeof raw.last === 'string' && Object.hasOwn(levelsById, raw.last)
          ? raw.last
          : DEFAULT_PROFILE.last,
      lastValidLocation:
        typeof raw.mapState?.lastValidLocation === 'string' &&
        Object.hasOwn(levelsById, raw.mapState.lastValidLocation)
          ? raw.mapState.lastValidLocation
          : typeof raw.last === 'string' && Object.hasOwn(levelsById, raw.last)
          ? raw.last
          : DEFAULT_PROFILE.last,
      ...(typeof raw.mapState?.cameraX === 'number' ? { cameraX: raw.mapState.cameraX } : {}),
      ...(typeof raw.mapState?.cameraY === 'number' ? { cameraY: raw.mapState.cameraY } : {}),
      ...(typeof raw.mapState?.cameraZoom === 'number' ? { cameraZoom: raw.mapState.cameraZoom } : {}),
      preferredView: raw.mapState?.preferredView === 'list' ? 'list' : 'map',
      novaCompanionMinimised: Boolean(raw.mapState?.novaCompanionMinimised),
    },
  };

  if (cleanUid) {
    merged.uid = cleanUid;
  } else {
    delete merged.uid;
  }
  if (cleanEmail) {
    merged.email = cleanEmail;
  } else {
    delete merged.email;
  }
  if (cleanUpdatedAt) {
    merged.updatedAt = cleanUpdatedAt;
  } else {
    delete merged.updatedAt;
  }

  merged.xpLedger = reconcileXpLedger(merged);
  merged.wardrobeUnlocked = computeWardrobeUnlocks(merged);
  if (
    merged.equippedWardrobeId &&
    !merged.wardrobeUnlocked.includes(merged.equippedWardrobeId)
  ) {
    merged.equippedWardrobeId = null;
  }
  return serializeForFirestore(merged);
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
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('guest');
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const cloudDebounceRef = useRef<number | null>(null);
  const userRef = useRef<UserProfile>(user);
  userRef.current = user;
  const pendingAuthOptionsRef = useRef<AuthSyncOptions | null>(null);
  const syncInFlightRef = useRef<Map<string, Promise<AuthSyncOutcome>>>(new Map());
  const remoteHydratedUidRef = useRef<string | null>(null);
  const pendingCloudWriteRef = useRef<boolean>(false);

  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'reduced-motion',
      Boolean(user.preferences.reducedMotion)
    );
  }, [user.preferences.reducedMotion]);

  const prepareAuthSync = useCallback((options: AuthSyncOptions) => {
    pendingAuthOptionsRef.current = options;
  }, []);

  const syncAuthenticatedUser = useCallback(
    async (firebaseUser: User, explicitOptions?: AuthSyncOptions): Promise<AuthSyncOutcome> => {
      const uid = firebaseUser.uid;
      const existingInFlight = syncInFlightRef.current.get(uid);
      if (existingInFlight) {
        return existingInFlight;
      }

      const options = explicitOptions ?? pendingAuthOptionsRef.current ?? undefined;
      pendingAuthOptionsRef.current = null;

      const syncTask = (async (): Promise<AuthSyncOutcome> => {
        setCloudSyncStatus('saving');
        setCloudSyncError(null);
        const accountKey = getUserKey(uid);
        let cachedProfile: UserProfile | null = null;
        try {
          const raw = window.localStorage.getItem(accountKey);
          if (raw) {
            cachedProfile = sanitizeProfile(JSON.parse(raw));
            cachedProfile.uid = uid;
            cachedProfile.email = firebaseUser.email || cachedProfile.email || '';
            setUser(cachedProfile);
          }
        } catch {
          // ignore cache read error
        }

        const docPath = `users/${uid}`;
        const docRef = doc(db, 'users', uid);

        try {
          const snap = await getDoc(docRef);
          remoteHydratedUidRef.current = uid;

          if (snap.exists()) {
            const data = snap.data() as Partial<UserProfile>;
            const synced = sanitizeProfile(data);
            synced.uid = uid;
            synced.email = firebaseUser.email || synced.email || '';
            setUser(synced);
            try {
              window.localStorage.setItem(accountKey, JSON.stringify(synced));
            } catch {
              // ignore
            }
            pendingCloudWriteRef.current = false;
            setCloudSyncStatus('synced');
            setCloudSyncError(null);
            setLastSyncedAt(
              new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            );
            return { profile: synced, synced: true };
          }

          const currentGuest = !userRef.current.uid ? userRef.current : null;
          const shouldImportGuest = options?.importGuestData !== false;
          const guestHasProgress = Boolean(
            currentGuest &&
              (currentGuest.created ||
                currentGuest.onboardingState?.started ||
                Object.keys(currentGuest.scores).length > 0 ||
                currentGuest.xpLedger.length > 0 ||
                (currentGuest.diagnosticHistory?.length ?? 0) > 0 ||
                currentGuest.role !== (roles[0] ?? 'Web developer'))
          );

          const baseProfile: UserProfile =
            cachedProfile ??
            (shouldImportGuest && guestHasProgress && currentGuest
              ? currentGuest
              : {
                  ...DEFAULT_PROFILE,
                  playerId: createPlayerId(),
                  preferences: { ...(currentGuest?.preferences ?? DEFAULT_PREFERENCES) },
                });

          const resolvedName =
            options?.displayName?.trim() ||
            firebaseUser.displayName ||
            (baseProfile.name && baseProfile.name !== 'Explorer' ? baseProfile.name : 'Explorer');

          const profileToCreate = sanitizeProfile({
            ...baseProfile,
            uid,
            email: firebaseUser.email || baseProfile.email || '',
            name: resolvedName,
            created: Boolean(baseProfile.created),
            updatedAt: new Date().toISOString(),
          });

          setUser(profileToCreate);
          try {
            window.localStorage.setItem(accountKey, JSON.stringify(profileToCreate));
          } catch {
            // ignore
          }

          await setDoc(docRef, serializeForFirestore(profileToCreate), { merge: true });
          pendingCloudWriteRef.current = false;
          setCloudSyncStatus('synced');
          setCloudSyncError(null);
          setLastSyncedAt(
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          );
          return { profile: profileToCreate, synced: true };
        } catch (err) {
          logFirestoreError(err, OperationType.WRITE, docPath);
          const errorMessage =
            err instanceof Error
              ? err.message
              : 'Unable to synchronise your profile with Cloud Firestore.';

          const currentGuest = !userRef.current.uid ? userRef.current : null;
          const fallbackBase = cachedProfile ?? currentGuest ?? userRef.current;
          const fallbackProfile = sanitizeProfile({
            ...fallbackBase,
            uid,
            email: firebaseUser.email || fallbackBase.email || '',
            name:
              options?.displayName?.trim() ||
              firebaseUser.displayName ||
              fallbackBase.name ||
              'Explorer',
          });

          setUser(fallbackProfile);
          try {
            window.localStorage.setItem(accountKey, JSON.stringify(fallbackProfile));
          } catch {
            // ignore
          }
          pendingCloudWriteRef.current = true;
          setCloudSyncStatus('offline');
          setCloudSyncError(errorMessage);
          return { profile: fallbackProfile, synced: false, error: errorMessage };
        } finally {
          syncInFlightRef.current.delete(uid);
          setAuthReady(true);
        }
      })();

      syncInFlightRef.current.set(uid, syncTask);
      return syncTask;
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        void syncAuthenticatedUser(firebaseUser);
      } else {
        remoteHydratedUidRef.current = null;
        pendingCloudWriteRef.current = false;
        setCloudSyncStatus('guest');
        setCloudSyncError(null);
        if (userRef.current.uid) {
          const guest = readInitialProfile();
          setUser(guest.profile);
        }
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [syncAuthenticatedUser]);

  useEffect(() => {
    return () => {
      if (cloudDebounceRef.current) {
        window.clearTimeout(cloudDebounceRef.current);
      }
    };
  }, []);

  const syncToCloud = useCallback((profile: UserProfile) => {
    if (!profile.uid) return;
    if (cloudDebounceRef.current) {
      window.clearTimeout(cloudDebounceRef.current);
    }

    pendingCloudWriteRef.current = true;
    setCloudSyncStatus('saving');
    cloudDebounceRef.current = window.setTimeout(async () => {
      const uid = profile.uid!;
      const docPath = `users/${uid}`;
      try {
        const docRef = doc(db, 'users', uid);
        const payload = serializeForFirestore({
          ...profile,
          updatedAt: new Date().toISOString(),
        });
        await setDoc(docRef, payload, { merge: true });
        pendingCloudWriteRef.current = false;
        setCloudSyncStatus('synced');
        setCloudSyncError(null);
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch (err) {
        logFirestoreError(err, OperationType.WRITE, docPath);
        pendingCloudWriteRef.current = true;
        setCloudSyncStatus('offline');
        setCloudSyncError(
          err instanceof Error
            ? err.message
            : 'Unable to save progress to Cloud Firestore.'
        );
      }
    }, 1200);
  }, []);

  const retryCloudSync = useCallback(async (): Promise<boolean> => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return false;

    if (cloudDebounceRef.current) {
      window.clearTimeout(cloudDebounceRef.current);
      cloudDebounceRef.current = null;
    }

    if (remoteHydratedUidRef.current !== firebaseUser.uid) {
      const outcome = await syncAuthenticatedUser(firebaseUser);
      return outcome.synced;
    }

    setCloudSyncStatus('saving');
    setCloudSyncError(null);
    const docPath = `users/${firebaseUser.uid}`;
    try {
      const docRef = doc(db, 'users', firebaseUser.uid);
      const payload = serializeForFirestore({
        ...userRef.current,
        uid: firebaseUser.uid,
        email: firebaseUser.email || userRef.current.email || '',
        updatedAt: new Date().toISOString(),
      });
      await setDoc(docRef, payload, { merge: true });
      pendingCloudWriteRef.current = false;
      setCloudSyncStatus('synced');
      setCloudSyncError(null);
      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      return true;
    } catch (err) {
      logFirestoreError(err, OperationType.WRITE, docPath);
      setCloudSyncStatus('offline');
      setCloudSyncError(
        err instanceof Error
          ? err.message
          : 'Unable to sync your profile with Cloud Firestore.'
      );
      return false;
    }
  }, [syncAuthenticatedUser]);

  const persist = useCallback(
    (next: UserProfile) => {
      try {
        if (next.uid) {
          window.localStorage.setItem(getUserKey(next.uid), JSON.stringify(next));
          syncToCloud(next);
        } else {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
        setMemoryOnly(false);
      } catch {
        setMemoryOnly(true);
      }
    },
    [syncToCloud]
  );

  const logout = useCallback(async () => {
    try {
      if (cloudDebounceRef.current) {
        window.clearTimeout(cloudDebounceRef.current);
        cloudDebounceRef.current = null;
      }
      remoteHydratedUidRef.current = null;
      pendingCloudWriteRef.current = false;
      await Promise.allSettled([
        signOut(auth),
        fetch('/api/auth/logout', { method: 'POST' }),
      ]);
      const guest = readInitialProfile();
      setUser(guest.profile);
      setCloudSyncStatus('guest');
      setCloudSyncError(null);
    } catch (err) {
      console.warn('Sign out error:', err);
    }
  }, []);

  const updateUser = useCallback(
    (updater: UserProfile | ((prev: UserProfile) => UserProfile)) => {
      setUser((prev) => {
        const rawNext = typeof updater === 'function' ? updater(prev) : updater;
        if (rawNext === prev) return prev;
        const unlocked = computeWardrobeUnlocks(rawNext);
        const equippedWardrobeId =
          rawNext.equippedWardrobeId && unlocked.includes(rawNext.equippedWardrobeId)
            ? rawNext.equippedWardrobeId
            : null;
        const next: UserProfile = {
          ...rawNext,
          lastActiveAt: rawNext.lastActiveAt || new Date().toISOString(),
          xpLedger: reconcileXpLedger(rawNext),
          wardrobeUnlocked: unlocked,
          equippedWardrobeId,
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

  const updateMapState = useCallback(
    (patch: Partial<NonNullable<UserProfile['mapState']>>) => {
      updateUser((prev) => ({
        ...prev,
        mapState: {
          currentWorldIndex: prev.mapState?.currentWorldIndex ?? 0,
          currentLevelId: prev.mapState?.currentLevelId ?? prev.last ?? 'P1',
          lastValidLocation: prev.mapState?.lastValidLocation ?? prev.last ?? 'P1',
          ...prev.mapState,
          ...patch,
        },
      }));
    },
    [updateUser]
  );

  const updateOnboardingState = useCallback(
    (patch: Partial<OnboardingState>) => {
      updateUser((prev) => {
        const resolvedChoice =
          patch.novaWelcomeChoice !== undefined
            ? patch.novaWelcomeChoice
            : prev.onboardingState?.novaWelcomeChoice;
        const validChoice =
          resolvedChoice === 'assessment' || resolvedChoice === 'explore'
            ? resolvedChoice
            : undefined;
        const nextOnboarding: OnboardingState = {
          started: prev.onboardingState?.started ?? false,
          currentStep: prev.onboardingState?.currentStep ?? 1,
          novaWelcomeSeen: prev.onboardingState?.novaWelcomeSeen ?? false,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        if (validChoice) {
          nextOnboarding.novaWelcomeChoice = validChoice;
        } else {
          delete nextOnboarding.novaWelcomeChoice;
        }
        return {
          ...prev,
          lastActiveAt: new Date().toISOString(),
          onboardingState: nextOnboarding,
        };
      });
    },
    [updateUser]
  );

  const saveQuizDraft = useCallback(
    (levelId: string, draft: QuizDraft | null) => {
      updateUser((prev) => {
        const nextDrafts = { ...(prev.quizDrafts ?? {}) };
        if (!draft) {
          delete nextDrafts[levelId];
        } else {
          nextDrafts[levelId] = { ...draft, updatedAt: new Date().toISOString() };
        }
        return {
          ...prev,
          lastActiveAt: new Date().toISOString(),
          quizDrafts: nextDrafts,
        };
      });
    },
    [updateUser]
  );

  const clearQuizDraft = useCallback(
    (levelId: string) => {
      saveQuizDraft(levelId, null);
    },
    [saveQuizDraft]
  );

  const saveArenaDraft = useCallback(
    (key: string, draft: ArenaDraft | null) => {
      updateUser((prev) => {
        const nextDrafts = { ...(prev.arenaDrafts ?? {}) };
        if (!draft) {
          delete nextDrafts[key];
        } else {
          nextDrafts[key] = { ...draft, updatedAt: new Date().toISOString() };
        }
        return {
          ...prev,
          lastActiveAt: new Date().toISOString(),
          arenaDrafts: nextDrafts,
        };
      });
    },
    [updateUser]
  );

  const incrementArenaFailure = useCallback(
    (key: string, errorMessage: string, code: string, language: string) => {
      updateUser((prev) => {
        const existing = prev.arenaDrafts?.[key];
        const nextCount = (existing?.failureCount ?? 0) + 1;
        return {
          ...prev,
          lastActiveAt: new Date().toISOString(),
          arenaDrafts: {
            ...(prev.arenaDrafts ?? {}),
            [key]: {
              key,
              code,
              language,
              ...(existing?.notes !== undefined ? { notes: existing.notes } : {}),
              ...(existing?.checklist !== undefined ? { checklist: existing.checklist } : {}),
              failureCount: nextCount,
              lastError: errorMessage,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateUser]
  );

  const setLearningSectionProgress = useCallback(
    (levelId: string, sectionIdx: number) => {
      updateUser((prev) => {
        if (prev.learningSectionProgress?.[levelId] === sectionIdx) return prev;
        return {
          ...prev,
          lastActiveAt: new Date().toISOString(),
          learningSectionProgress: {
            ...(prev.learningSectionProgress ?? {}),
            [levelId]: sectionIdx,
          },
        };
      });
    },
    [updateUser]
  );

  const dismissNovaTip = useCallback(
    (tipId: string) => {
      updateUser((prev) => {
        const current = prev.dismissedNovaTips ?? [];
        if (current.includes(tipId)) return prev;
        return {
          ...prev,
          dismissedNovaTips: [...current, tipId],
        };
      });
    },
    [updateUser]
  );

  const markCelebrationSeen = useCallback(
    (celebrationKey: string) => {
      updateUser((prev) => {
        const current = prev.seenCelebrations ?? [];
        if (current.includes(celebrationKey)) return prev;
        return {
          ...prev,
          seenCelebrations: [...current, celebrationKey],
        };
      });
    },
    [updateUser]
  );

  const setInterfaceModeOverride = useCallback(
    (override: 'auto' | 'focus' | 'standard') => {
      updateUser((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          interfaceModeOverride: override,
        },
      }));
    },
    [updateUser]
  );

  return useMemo(
    () => ({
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
      updateMapState,
      updateOnboardingState,
      saveQuizDraft,
      clearQuizDraft,
      saveArenaDraft,
      incrementArenaFailure,
      setLearningSectionProgress,
      dismissNovaTip,
      markCelebrationSeen,
      setInterfaceModeOverride,
      authReady,
      cloudSyncStatus,
      cloudSyncError,
      lastSyncedAt,
      prepareAuthSync,
      syncAuthenticatedUser,
      retryCloudSync,
      logout,
    }),
    [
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
      updateMapState,
      updateOnboardingState,
      saveQuizDraft,
      clearQuizDraft,
      saveArenaDraft,
      incrementArenaFailure,
      setLearningSectionProgress,
      dismissNovaTip,
      markCelebrationSeen,
      setInterfaceModeOverride,
      authReady,
      cloudSyncStatus,
      cloudSyncError,
      lastSyncedAt,
      prepareAuthSync,
      syncAuthenticatedUser,
      retryCloudSync,
      logout,
    ]
  );
}
