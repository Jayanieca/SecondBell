export interface World {
  name: string;
  levelIds: string[];
}

export interface RouteInfo {
  project: string;
  sequence: string[];
  checks: string[];
  evidence: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  difficulty?: string;
}

export interface TestCase {
  input: string;
  expected: string;
}

export interface Challenge {
  name: string;
  task: string;
  hint: string;
  solution: string;
  tests: TestCase[];
}

export interface Level {
  id: string;
  world: string;
  title: string;
  area?: string;
  language?: string;
  difficulty: string;
  xp: number;
  requires: string[];
  requiresSelectedRoute?: boolean;
  routes?: Record<string, RouteInfo>;
  topics?: string;
  objective: string;
  quest?: string;
  pass?: string;
  badge?: string;
  notes: string[];
  example: string;
  starter?: string;
  dataset?: string;
  log?: string[];
  matrix?: string;
  assessment?: string;
  sources: string[];
  quiz: QuizQuestion[];
  practice: Challenge[];
  boss: Challenge;
}

export interface CurriculumData {
  title: string;
  track: string;
  worlds: World[];
  rules: string[];
  routes: Record<string, RouteInfo>;
  levels: Level[];
}

export type ProjectStatus =
  | 'Draft'
  | 'Not Started'
  | 'In Progress'
  | 'Ready for Submission'
  | 'Submitted'
  | 'Pending Review'
  | 'Under Review'
  | 'Changes Requested'
  | 'Resubmitted'
  | 'Verified'
  | 'Rejected';

export interface ProjectWorkspaceRecord {
  projectId: string;
  status: ProjectStatus;
  completedMilestones: number[];
  notes: string;
  repoUrl: string;
  liveUrl: string;
  screenshots: string[];
  docs: string;
  testingEvidence: string;
  limitations: string;
  futurePlans: string;
  rubricScores: Record<string, number>;
  verified: boolean;
  codeSnippet?: string;
  supportingLinks?: string[];
  feedback?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  submissionDate?: string;
  updatedAt: string;
}

export interface ProjectSubmission {
  id: string;
  projectId: string;
  projectTitle: string;
  studentUid: string;
  studentName: string;
  studentEmail?: string;
  world?: string;
  levelId?: string;
  repoUrl: string;
  liveUrl?: string;
  description: string;
  codeSnippet?: string;
  testingEvidence: string;
  supportingLinks?: string[];
  status: ProjectStatus;
  rubricScores: Record<string, number>;
  feedback?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  submissionDate: string;
  updatedAt: string;
}

export interface NovaConversation {
  id: string;
  title: string;
  levelId?: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  isBookmarked?: boolean;
}

export interface NovaChatMessage {
  id: string;
  conversationId: string;
  sender: 'nova' | 'user';
  text: string;
  timestamp: string;
  model?: string;
  contextLevelId?: string;
  isBookmarked?: boolean;
}

export interface NovaLearningMemory {
  preferredStyle: 'simple' | 'analogies' | 'rigorous' | 'socratic';
  programmingLanguage: string;
  careerObjective: string;
  revisionTopics: string[];
  enabled: boolean;
  lastUpdated: string;
}

export interface ProjectDraft {
  summary: string;
  repoUrl: string;
  contribution: string;
  limitations: string;
  updatedAt: string;
}

export type DiagnosticStatus = 'correct' | 'needs_practice' | 'skipped';

export type LevelTabId =
  | 'overview'
  | 'learn'
  | 'quiz'
  | 'practice'
  | 'boss'
  | 'resources';

export interface QuizAttemptRecord {
  score: number;
  total: number;
  percentage: number;
  timestamp: string;
}

export interface XpTransaction {
  id: string;
  playerId: string;
  levelId: string;
  reason: string;
  amount: number;
  timestamp: string;
  status: 'verified' | 'pending_review';
}

export interface PracticalSubmission {
  code: string;
  language: string;
  status:
    | 'Passed'
    | 'Failed'
    | 'Runtime Error'
    | 'Compilation Error'
    | 'Time Limit Exceeded'
    | 'Pending Review'
    | 'Self-Assessed';
  evidenceUrl?: string;
  notes?: string;
  checklist?: boolean[];
  updatedAt: string;
}

export interface StudentBackground {
  previousExperience: 'none' | 'coursework' | 'scripts' | 'projects_work' | '';
  familiarLanguages: string[];
  projectExperience: 'none' | 'labs' | 'few_projects' | 'production' | '';
  weeklyHours: '2-4' | '5-8' | '9-12' | '12+' | '';
  internshipTimeline: 'exploring' | '3_months' | '6_months' | '12_months' | '';
}

export type SkillClassification =
  | 'UNASSESSED'
  | 'BEGINNER'
  | 'DEVELOPING'
  | 'INTERMEDIATE'
  | 'STRONG';

export type SkillGapCategory =
  | 'Demonstrated'
  | 'Needs revision'
  | 'Needs practice'
  | 'Missing foundation'
  | 'Not assessed';

export interface DiagnosticQuestionItem {
  questionId: string;
  levelId: string;
  skillCategory: string;
  questionType: 'conceptual' | 'application';
  difficulty: string;
  topicRef: string;
  codeSnippet?: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  sources: string[];
}

export interface DiagnosticPracticalItem {
  practicalId: string;
  levelId: string;
  skillCategory: string;
  title: string;
  prompt: string;
  challengeIndex: number;
}

export interface DiagnosticResponseRecord {
  questionId: string;
  levelId: string;
  skillCategory: string;
  questionType: 'conceptual' | 'application';
  selectedOption: number | null;
  skipped: boolean;
  flagged: boolean;
  correct: boolean;
}

export interface DiagnosticPracticalRecord {
  practicalId: string;
  levelId: string;
  skillCategory: string;
  attempted: boolean;
  passed: boolean;
  status: string;
  code?: string;
}

export interface DiagnosticDraft {
  role: string;
  startedAt: string;
  updatedAt: string;
  currentStepIndex: number;
  questionIds: string[];
  practicalIds: string[];
  answers: Record<string, number | null>;
  skippedIds: string[];
  flaggedIds: string[];
  practicalResults: Record<string, DiagnosticPracticalRecord>;
  elapsedSeconds: number;
}

export interface DiagnosticAttemptRecord {
  attemptId: string;
  role: string;
  submittedAt: string;
  elapsedSeconds: number;
  responses: DiagnosticResponseRecord[];
  practicalResults: DiagnosticPracticalRecord[];
  coveragePct: number;
}

export interface SkillEvaluationRecord {
  skillName: string;
  levelIds: string[];
  questionsAttempted: number;
  questionsSkipped: number;
  correctAnswers: number;
  questionIds: string[];
  difficulties: string[];
  practicalAttempted: number;
  practicalPassed: number;
  evidenceSources: string[];
  assessedAt: string | null;
  confidence: 'Low' | 'Medium' | 'High';
  classification: SkillClassification;
  demonstratedScore: number;
  targetScore: number;
}

export interface SkillGapItem {
  skillName: string;
  category: SkillGapCategory;
  classification: SkillClassification;
  priorityRank: number;
  priorityScore: number;
  whyItMatters: string;
  currentEvidence: string;
  recommendedLevelId: string;
  downstreamCount: number;
  evaluation: SkillEvaluationRecord;
}

export type StudyAvailabilityPreset =
  | '30_min_day'
  | '1_hour_day'
  | '2_hours_day'
  | 'custom';

export type TargetTimelinePreset =
  | '2_weeks'
  | '4_weeks'
  | '8_weeks'
  | '12_weeks'
  | 'custom_date';

export type RoadmapFocusPreference =
  | 'gaps_first'
  | 'balanced_route'
  | 'practical_first';

export interface RoadmapConfig {
  availabilityPreset: StudyAvailabilityPreset;
  customWeeklyHours: number;
  timelinePreset: TargetTimelinePreset;
  customTargetDate: string;
  focusPreference: RoadmapFocusPreference;
  showOptionalAdvanced: boolean;
  levelHourOverrides: Record<string, number>;
}

export interface UserPreferences {
  defaultTimedQuiz: boolean;
  reducedMotion: boolean;
  showWorkedSolutionsWarning: boolean;
  instantTravel?: boolean;
  lowPerformanceMode?: boolean;
  interfaceModeOverride?: 'auto' | 'focus' | 'standard';
}

export interface OnboardingState {
  started: boolean;
  currentStep: number; // 1..5
  novaWelcomeSeen: boolean;
  novaWelcomeChoice?: 'assessment' | 'explore';
  updatedAt: string;
}

export interface QuizDraft {
  levelId: string;
  currentIdx: number;
  selectedAnswers: Record<number, number>;
  flagged: Record<number, boolean>;
  shuffleOptions: boolean;
  timedMode: boolean;
  secondsLeft: number;
  updatedAt: string;
}

export interface ArenaDraft {
  key: string; // `${levelId}-${exerciseIdx}` or `boss-${levelId}`
  code: string;
  language: string;
  failureCount?: number;
  lastError?: string;
  checklist?: boolean[];
  notes?: string;
  updatedAt: string;
}

export interface MapLocationState {
  currentWorldIndex: number;
  currentLevelId: string;
  lastValidLocation: string;
  cameraX?: number;
  cameraY?: number;
  cameraZoom?: number;
  preferredView?: 'map' | 'list';
  novaCompanionMinimised?: boolean;
}

export interface UserProfile {
  uid?: string;
  email?: string;
  updatedAt?: string;
  playerId: string;
  name: string;
  nickname: string;
  department: string;
  yearOfStudy: string;
  learningStyle?: string;
  exploringBeforeDeciding: boolean;
  role: string;
  studentBackground: StudentBackground;
  roadmapConfig: RoadmapConfig;
  type: number;
  bodyStyle: number;
  skin: number;
  faceShape: number;
  eyeStyle: number;
  eyeColour: number;
  eyebrowStyle?: number;
  expression?: number;
  facialHair?: number;
  hair: number;
  style: number;
  outfitStyle: number;
  coat: number;
  secondaryColor?: number;
  shoeColor?: number;
  glowColor?: number;
  shoeStyle: number;
  gear: number;
  glasses: number;
  headphones: number;
  hat?: number;
  backpack: number;
  watch?: number;
  cape?: number;
  companion?: number;
  holoDisplay?: number;
  achievementPin?: number;
  accessory: number;
  wardrobeUnlocked: string[];
  equippedWardrobeId?: string | null;
  wardrobeFavourites?: string[];
  created: boolean;
  onboardingState?: OnboardingState;
  scores: Record<string, number>;
  quizAttempts: Record<string, QuizAttemptRecord[]>;
  quizDrafts?: Record<string, QuizDraft>;
  practiceDone: Record<string, number[]>;
  arenaDrafts?: Record<string, ArenaDraft>;
  bossCleared: Record<string, boolean>;
  xpLedger: XpTransaction[];
  arenaSubmissions: Record<string, PracticalSubmission>;
  visitedLessons: string[];
  readingProgress: Record<string, number>;
  learningSectionProgress?: Record<string, number>;
  bookmarks: string[];
  personalNotes: Record<string, string>;
  lastSection: Record<string, LevelTabId>;
  learningFontSize: 'sm' | 'md' | 'lg';
  diagnostics: Record<string, DiagnosticStatus>;
  diagnosticDraft: DiagnosticDraft | null;
  diagnosticHistory: DiagnosticAttemptRecord[];
  diagnosticAnsweredQuestionIds: string[];
  projectDrafts: Record<string, ProjectDraft>;
  projectWorkspaces: Record<string, ProjectWorkspaceRecord>;
  projectSavedIdeas: string[];
  projectShowcasePublic: boolean;
  favouriteAchievements?: string[];
  dismissedNovaTips?: string[];
  seenCelebrations?: string[];
  lastActiveAt?: string;
  preferences: UserPreferences;
  mapState?: MapLocationState;
  demo: boolean;
  last: string;
}

export type AchievementCategory =
  | 'First Steps'
  | 'Programming'
  | 'Data Structures'
  | 'Core Systems'
  | 'Development'
  | 'Artificial Intelligence'
  | 'Career Preparation'
  | 'Projects'
  | 'Consistency'
  | 'Mastery'
  | 'Milestone'
  | 'Exploration'
  | 'Capstone';

export type AchievementRarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  rarity?: AchievementRarity;
  xpBonusLabel: string;
  unlockCondition?: string;
  associatedSkill?: string;
  cosmeticReward?: string;
  isUnlocked: (user: UserProfile) => boolean;
}
