import { getRoute, getWorldIndexForLevel, levels, levelsById, worlds } from './loadCurriculum';
import type {
  DiagnosticPracticalItem,
  DiagnosticQuestionItem,
  StudentBackground,
} from '../types/curriculum';

export interface RoleSkillSpec {
  skillName: string;
  levelIds: string[];
  targetScore: number;
  whyItMatters: string;
}

export interface CareerRoleBlueprint {
  roleKey: string;
  displayName: string;
  description: string;
  skills: RoleSkillSpec[];
  worldNames: string[];
  capstoneProject: string;
}

function resolveWorldNames(sequence: string[]): string[] {
  const indices = new Set<number>();
  for (const id of sequence) {
    const idx = getWorldIndexForLevel(id);
    if (idx >= 0) indices.add(idx);
  }
  return [...indices].sort((a, b) => a - b).map((idx) => worlds[idx]?.name ?? '').filter(Boolean);
}

export const CAREER_ROLE_BLUEPRINTS: Record<string, CareerRoleBlueprint> = {
  'Web developer': {
    roleKey: 'Web developer',
    displayName: 'Web Developer',
    description:
      'Design accessible interfaces, build interactive client applications, connect REST APIs, and persist data with relational databases.',
    capstoneProject: getRoute('Web developer').project,
    worldNames: resolveWorldNames(getRoute('Web developer').sequence),
    skills: [
      {
        skillName: 'Programming fundamentals',
        levelIds: ['P1', 'P2', 'P3', 'P4'],
        targetScore: 80,
        whyItMatters:
          'Variables, control flow, loops, and pure functions underpin every browser script and server handler.',
      },
      {
        skillName: 'HTML',
        levelIds: ['S1'],
        targetScore: 80,
        whyItMatters:
          'Semantic document structure, accessible forms, and keyboard navigation determine usability and DOM reliability.',
      },
      {
        skillName: 'CSS',
        levelIds: ['S2'],
        targetScore: 75,
        whyItMatters:
          'Responsive layouts, Flexbox/Grid, and box-model sizing prevent overflow across mobile and desktop viewports.',
      },
      {
        skillName: 'JavaScript',
        levelIds: ['S3'],
        targetScore: 85,
        whyItMatters:
          'Event handling, DOM updates, input validation, and array transformations power interactive web apps.',
      },
      {
        skillName: 'APIs',
        levelIds: ['C6', 'S5', 'S7'],
        targetScore: 80,
        whyItMatters:
          'HTTP status codes, asynchronous fetch, and validated backend routes keep client-server contracts reliable.',
      },
      {
        skillName: 'React',
        levelIds: ['S6'],
        targetScore: 80,
        whyItMatters:
          'Component state, props, and immutable updates allow complex multi-screen user flows without state bugs.',
      },
      {
        skillName: 'Git',
        levelIds: ['S4'],
        targetScore: 75,
        whyItMatters:
          'Branching, clean commits, and resolving merge conflicts are daily requirements in team web engineering.',
      },
      {
        skillName: 'SQL',
        levelIds: ['C3', 'C4'],
        targetScore: 80,
        whyItMatters:
          'Relational keys, joins, and parameterised queries store application records safely without corruption.',
      },
    ],
  },
  'AI/ML engineer': {
    roleKey: 'AI/ML engineer',
    displayName: 'AI/ML Engineer',
    description:
      'Build reproducible data pipelines, train baseline and deep learning models, and evaluate predictions rigorously.',
    capstoneProject: getRoute('AI/ML engineer').project,
    worldNames: resolveWorldNames(getRoute('AI/ML engineer').sequence),
    skills: [
      {
        skillName: 'Python',
        levelIds: ['P1', 'P2', 'P3', 'P4', 'P5'],
        targetScore: 85,
        whyItMatters:
          'Clean functions, collections, and file handling are required to prepare datasets and implement training workflows.',
      },
      {
        skillName: 'Mathematics',
        levelIds: ['A1'],
        targetScore: 80,
        whyItMatters:
          'Vectors, dot products, and gradients explain how models represent features and update parameters.',
      },
      {
        skillName: 'Statistics',
        levelIds: ['A2'],
        targetScore: 80,
        whyItMatters:
          'Distributions, variance, conditional probability, and sampling prevent misleading data conclusions.',
      },
      {
        skillName: 'Data handling',
        levelIds: ['A3'],
        targetScore: 80,
        whyItMatters:
          'Cleaning missing entries, scaling features, and visualising subsets protect models from bad inputs.',
      },
      {
        skillName: 'Machine learning',
        levelIds: ['A4', 'A6'],
        targetScore: 80,
        whyItMatters:
          'Train/validation splits, baseline models, and neural layers form the core of predictive systems.',
      },
      {
        skillName: 'Model evaluation',
        levelIds: ['A5'],
        targetScore: 85,
        whyItMatters:
          'Precision, recall, error costs, and overfitting checks stop flawed models from reaching production.',
      },
    ],
  },
  'Embedded developer': {
    roleKey: 'Embedded developer',
    displayName: 'Embedded Systems Developer',
    description:
      'Write deterministic low-level C routines, reason about memory and registers, and process real-world sensor streams.',
    capstoneProject: getRoute('Embedded developer').project,
    worldNames: resolveWorldNames(getRoute('Embedded developer').sequence),
    skills: [
      {
        skillName: 'C programming',
        levelIds: ['P6', 'P2', 'P3', 'P4'],
        targetScore: 85,
        whyItMatters:
          'Explicit control flow and structured C functions execute predictably on constrained microcontrollers.',
      },
      {
        skillName: 'Data types',
        levelIds: ['P1', 'P6', 'C1'],
        targetScore: 80,
        whyItMatters:
          'Binary representation, bit widths, and overflow awareness prevent silent hardware telemetry errors.',
      },
      {
        skillName: 'Pointers',
        levelIds: ['P6'],
        targetScore: 85,
        whyItMatters:
          'Safe pointer dereferencing, bounds checks, and buffer manipulation avoid memory corruption in firmware.',
      },
      {
        skillName: 'Computer architecture',
        levelIds: ['C1', 'C2'],
        targetScore: 80,
        whyItMatters:
          'Understanding registers, memory cycles, and task scheduling keeps timing-critical loops safe.',
      },
      {
        skillName: 'Sensor data processing',
        levelIds: ['P3', 'P4', 'P6', 'I8'],
        targetScore: 80,
        whyItMatters:
          'Filtering invalid samples and computing rolling metrics safely turns noisy readings into reliable signals.',
      },
    ],
  },
  'Cloud engineer': {
    roleKey: 'Cloud engineer',
    displayName: 'Cloud Engineer',
    description:
      'Automate Linux environments, containerise services cleanly, verify network paths, and ship tested CI/CD releases.',
    capstoneProject: getRoute('Cloud engineer').project,
    worldNames: resolveWorldNames(getRoute('Cloud engineer').sequence),
    skills: [
      {
        skillName: 'Linux',
        levelIds: ['I1'],
        targetScore: 85,
        whyItMatters:
          'Shell navigation, log filtering, pipes, and file permissions underpin nearly all cloud infrastructure.',
      },
      {
        skillName: 'Networking',
        levelIds: ['C6'],
        targetScore: 80,
        whyItMatters:
          'DNS, TCP, TLS, and HTTP diagnostics are essential when debugging unreachable services and ports.',
      },
      {
        skillName: 'Git',
        levelIds: ['S4'],
        targetScore: 75,
        whyItMatters:
          'Versioned infrastructure configs and clean merges trigger reliable automated pipelines.',
      },
      {
        skillName: 'Docker',
        levelIds: ['I2'],
        targetScore: 85,
        whyItMatters:
          'Reproducible container builds, port mappings, and clean runtimes ensure consistent deployments.',
      },
      {
        skillName: 'Cloud fundamentals',
        levelIds: ['I2', 'P4'],
        targetScore: 80,
        whyItMatters:
          'Stateless vs persistent storage, environment variables, and health checks keep services resilient.',
      },
      {
        skillName: 'CI/CD',
        levelIds: ['I3', 'P2', 'P3'],
        targetScore: 80,
        whyItMatters:
          'Automated test gates block broken artifacts from shipping and enable fast verified rollbacks.',
      },
    ],
  },
  'Software developer': {
    roleKey: 'Software developer',
    displayName: 'Software Developer',
    description:
      'Architect modular object-oriented software, select optimal data structures, verify edge cases, and collaborate cleanly.',
    capstoneProject: getRoute('Software developer').project,
    worldNames: resolveWorldNames(getRoute('Software developer').sequence),
    skills: [
      {
        skillName: 'Programming',
        levelIds: ['P1', 'P2', 'P3', 'P4'],
        targetScore: 85,
        whyItMatters:
          'Core control flow, modular decomposition, and clean helper functions anchor every software codebase.',
      },
      {
        skillName: 'Object-oriented programming',
        levelIds: ['P7'],
        targetScore: 80,
        whyItMatters:
          'Encapsulation, invariant enforcement, and clean class interfaces keep growing systems maintainable.',
      },
      {
        skillName: 'Arrays',
        levelIds: ['D1'],
        targetScore: 85,
        whyItMatters:
          'Index safety, in-place shifts, and complexity awareness prevent off-by-one defects and slow bottlenecks.',
      },
      {
        skillName: 'Searching and sorting',
        levelIds: ['D3'],
        targetScore: 80,
        whyItMatters:
          'Binary search, ordering invariants, and Big-O reasoning enable responsive lookup and ranking.',
      },
      {
        skillName: 'Stacks and queues',
        levelIds: ['D5'],
        targetScore: 80,
        whyItMatters:
          'LIFO/FIFO discipline solves undo histories, scheduling queues, and bracket/state validation.',
      },
      {
        skillName: 'Software engineering',
        levelIds: ['C7', 'I6', 'I7'],
        targetScore: 80,
        whyItMatters:
          'Acceptance boundaries, failure handling, and clear documentation separate prototypes from reliable software.',
      },
      {
        skillName: 'Git',
        levelIds: ['S4'],
        targetScore: 75,
        whyItMatters:
          'Branching workflows, peer code review, and clean conflict resolution keep team delivery moving.',
      },
    ],
  },
  'Defensive security analyst': {
    roleKey: 'Defensive security analyst',
    displayName: 'Defensive Security Analyst',
    description:
      'Audit access permissions, monitor logs for anomalies, protect privacy, and harden networked systems in educational scenarios.',
    capstoneProject: getRoute('Defensive security analyst').project,
    worldNames: resolveWorldNames(getRoute('Defensive security analyst').sequence),
    skills: [
      {
        skillName: 'Networking',
        levelIds: ['C6'],
        targetScore: 85,
        whyItMatters:
          'Inspecting DNS, TLS handshakes, and HTTP traffic exposes misconfigurations and unsafe plaintext paths.',
      },
      {
        skillName: 'Linux',
        levelIds: ['I1'],
        targetScore: 85,
        whyItMatters:
          'Auditing log streams, file permissions, and process boundaries starts at the Linux shell.',
      },
      {
        skillName: 'Operating systems',
        levelIds: ['C1', 'C2'],
        targetScore: 80,
        whyItMatters:
          'Understanding memory, locks, and process isolation clarifies how systems enforce runtime boundaries.',
      },
      {
        skillName: 'Access control',
        levelIds: ['I4'],
        targetScore: 85,
        whyItMatters:
          'Least-privilege role reviews prevent unauthorised data reads and horizontal permission leaks.',
      },
      {
        skillName: 'Privacy',
        levelIds: ['I4', 'P2', 'P3'],
        targetScore: 80,
        whyItMatters:
          'Data minimisation and safe aggregation protect sensitive learner records in compliance reviews.',
      },
      {
        skillName: 'Defensive security fundamentals',
        levelIds: ['I4', 'S4', 'P4'],
        targetScore: 80,
        whyItMatters:
          'Consistent patching, input boundary checks, and repeatable review checklists reduce attack surfaces.',
      },
    ],
  },
};

export function getRoleBlueprint(role: string): CareerRoleBlueprint {
  return CAREER_ROLE_BLUEPRINTS[role] ?? CAREER_ROLE_BLUEPRINTS['Web developer'];
}

/**
 * Reviewed Diagnostic Question Bank built strictly from curriculum.json reviewed items,
 * preserving original question IDs (e.g. P1-Q1) and topic references.
 */
export function getDiagnosticBankForRole(role: string): DiagnosticQuestionItem[] {
  const blueprint = getRoleBlueprint(role);
  const bank: DiagnosticQuestionItem[] = [];
  const seenKey = new Set<string>();

  for (const skill of blueprint.skills) {
    for (const levelId of skill.levelIds) {
      const level = levelsById[levelId];
      if (!level) continue;
      level.quiz.forEach((q, qIdx) => {
        const questionId = `${level.id}-Q${qIdx + 1}`;
        // Keep one primary skill category per questionId for clean independent scoring
        if (seenKey.has(questionId)) return;
        seenKey.add(questionId);

        const qType: 'conceptual' | 'application' =
          (q.difficulty ?? '').toLowerCase() === 'application'
            ? 'application'
            : 'conceptual';

        const mentionsCode = /\b(print|output|code|returns?|snippet|query|select|int|def |function|const )\b/i.test(
          q.question
        );

        bank.push({
          questionId,
          levelId: level.id,
          skillCategory: skill.skillName,
          questionType: qType,
          difficulty: q.difficulty ?? (qType === 'application' ? 'Application' : 'Recall'),
          topicRef: level.topics ?? level.title,
          codeSnippet: mentionsCode && level.example ? level.example : undefined,
          question: q.question,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation,
          sources: level.sources ?? [],
        });
      });
    }
  }

  return bank;
}

export function getDiagnosticPracticalsForRole(role: string): DiagnosticPracticalItem[] {
  const blueprint = getRoleBlueprint(role);
  const items: DiagnosticPracticalItem[] = [];
  const usedLevels = new Set<string>();

  // Prefer levels that can execute cleanly in browser first, then fall back to role sequence levels
  const roleLevels = blueprint.skills.flatMap((s) =>
    s.levelIds.map((levelId) => ({ levelId, skillName: s.skillName }))
  );

  const scorePriority = (levelId: string) => {
    const lang = (levelsById[levelId]?.language ?? '').toLowerCase();
    if (lang.includes('python') || lang === 'javascript') return 3;
    if (lang.includes('sql') || lang === 'html' || lang === 'css') return 2;
    return 1;
  };

  const sorted = [...roleLevels].sort(
    (a, b) => scorePriority(b.levelId) - scorePriority(a.levelId)
  );

  for (const entry of sorted) {
    if (items.length >= 2) break;
    if (usedLevels.has(entry.levelId)) continue;
    const lvl = levelsById[entry.levelId];
    if (!lvl || !lvl.practice[0]) continue;
    usedLevels.add(entry.levelId);
    const challenge = lvl.practice[0];
    items.push({
      practicalId: `${lvl.id}-PR1`,
      levelId: lvl.id,
      skillCategory: entry.skillName,
      title: `${lvl.id}: ${challenge.name}`,
      prompt: challenge.task,
      challengeIndex: 0,
    });
  }

  return items;
}

/**
 * Selects ~10 conceptual + ~5 application questions (+ extra when role has 7-8 skills)
 * and 2 practical challenges, adapting question selection from background without
 * pre-marking any skill proficient.
 */
export function selectDiagnosticAssessment(
  role: string,
  background: StudentBackground,
  previouslyAnsweredIds: string[] = []
): {
  questions: DiagnosticQuestionItem[];
  practicals: DiagnosticPracticalItem[];
} {
  const blueprint = getRoleBlueprint(role);
  const bank = getDiagnosticBankForRole(role);
  const seenSet = new Set(previouslyAnsweredIds);

  const skillCount = blueprint.skills.length;
  // Scale slightly when a role requires 7–8 skills so every skill gets at least 2 probes
  const targetConceptual = skillCount >= 7 ? 11 : 10;
  const targetApplication = skillCount >= 7 ? 6 : 5;
  const totalTarget = targetConceptual + targetApplication;

  const isExperienced =
    background.previousExperience === 'scripts' ||
    background.previousExperience === 'projects_work' ||
    background.projectExperience === 'few_projects' ||
    background.projectExperience === 'production';

  const conceptualGoal = isExperienced ? targetConceptual - 2 : targetConceptual;
  const applicationGoal = totalTarget - conceptualGoal;

  const pickFromPool = (
    pool: DiagnosticQuestionItem[],
    preferType: 'conceptual' | 'application'
  ): DiagnosticQuestionItem | undefined => {
    const typed = pool.filter((q) => q.questionType === preferType);
    const candidates = typed.length > 0 ? typed : pool;
    const unseen = candidates.filter((q) => !seenSet.has(q.questionId));
    return unseen[0] ?? candidates[0];
  };

  const pickedIds = new Set<string>();
  const selected: DiagnosticQuestionItem[] = [];

  // Pass 1: Ensure every skill in the career role receives 1 conceptual and 1 application probe where available
  for (const skill of blueprint.skills) {
    const skillPool = bank.filter(
      (q) => q.skillCategory === skill.skillName && !pickedIds.has(q.questionId)
    );
    const cCount = selected.filter((q) => q.questionType === 'conceptual').length;
    const aCount = selected.filter((q) => q.questionType === 'application').length;

    const firstType: 'conceptual' | 'application' =
      isExperienced && aCount < applicationGoal ? 'application' : 'conceptual';
    const first = pickFromPool(skillPool, firstType);
    if (first) {
      pickedIds.add(first.questionId);
      selected.push(first);
    }

    if (selected.length < totalTarget) {
      const remPool = bank.filter(
        (q) => q.skillCategory === skill.skillName && !pickedIds.has(q.questionId)
      );
      const secondType: 'conceptual' | 'application' =
        cCount < conceptualGoal ? 'conceptual' : 'application';
      const second = pickFromPool(remPool, secondType);
      if (second) {
        pickedIds.add(second.questionId);
        selected.push(second);
      }
    }
  }

  // Pass 2: Top up to target conceptual/application quotas across role bank
  while (selected.length < totalTarget) {
    const cCount = selected.filter((q) => q.questionType === 'conceptual').length;
    const desiredType: 'conceptual' | 'application' =
      cCount < conceptualGoal ? 'conceptual' : 'application';
    const remaining = bank.filter((q) => !pickedIds.has(q.questionId));
    if (remaining.length === 0) break;
    const nextQ = pickFromPool(remaining, desiredType);
    if (!nextQ) break;
    pickedIds.add(nextQ.questionId);
    selected.push(nextQ);
  }

  // Sort cleanly: conceptual section first, then application section
  const ordered = [
    ...selected.filter((q) => q.questionType === 'conceptual'),
    ...selected.filter((q) => q.questionType === 'application'),
  ];

  const practicals = getDiagnosticPracticalsForRole(role);

  return { questions: ordered, practicals };
}

export function findDiagnosticQuestionById(
  questionId: string
): DiagnosticQuestionItem | undefined {
  for (const roleKey of Object.keys(CAREER_ROLE_BLUEPRINTS)) {
    const found = getDiagnosticBankForRole(roleKey).find(
      (q) => q.questionId === questionId
    );
    if (found) return found;
  }
  // Direct fallback from level ID pattern (e.g. P1-Q1)
  const match = /^([A-Z]\d+)-Q(\d+)$/.exec(questionId);
  if (match) {
    const lvl = levelsById[match[1]];
    const idx = Number(match[2]) - 1;
    const q = lvl?.quiz[idx];
    if (lvl && q) {
      return {
        questionId,
        levelId: lvl.id,
        skillCategory: lvl.title,
        questionType:
          (q.difficulty ?? '').toLowerCase() === 'application'
            ? 'application'
            : 'conceptual',
        difficulty: q.difficulty ?? 'Recall',
        topicRef: lvl.topics ?? lvl.title,
        question: q.question,
        options: q.options,
        answerIndex: q.answerIndex,
        explanation: q.explanation,
        sources: lvl.sources ?? [],
      };
    }
  }
  return undefined;
}

export function getAllRolePracticalCandidates(role: string): DiagnosticPracticalItem[] {
  const blueprint = getRoleBlueprint(role);
  const items: DiagnosticPracticalItem[] = [];
  const seen = new Set<string>();
  for (const skill of blueprint.skills) {
    for (const lvlId of skill.levelIds) {
      if (seen.has(lvlId)) continue;
      seen.add(lvlId);
      const lvl = levelsById[lvlId];
      if (!lvl || !lvl.practice[0]) continue;
      items.push({
        practicalId: `${lvl.id}-PR1`,
        levelId: lvl.id,
        skillCategory: skill.skillName,
        title: `${lvl.id}: ${lvl.practice[0].name}`,
        prompt: lvl.practice[0].task,
        challengeIndex: 0,
      });
    }
  }
  return items;
}

export function getDiagnosticBankCount(): number {
  return levels.reduce((sum, l) => sum + l.quiz.length, 0);
}
