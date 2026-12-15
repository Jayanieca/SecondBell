import type { Level } from '../types/curriculum';

export type TaskArenaType =
  | 'coding'
  | 'sql'
  | 'html_css'
  | 'numerical'
  | 'system_design'
  | 'project_based';

export interface TaskClassification {
  taskType: TaskArenaType;
  label: string;
  modeDescription: string;
  supportsCodeSandbox: boolean;
  supportsPreview: boolean;
}

export function classifyLevelTaskType(
  level: Level,
  exercisePrompt?: string
): TaskClassification {
  const lang = (level.language ?? '').toLowerCase().trim();
  const promptLower = (exercisePrompt ?? '').toLowerCase();
  const levelTopics = (level.topics ?? '').toLowerCase();
  const titleLower = level.title.toLowerCase();

  if (lang === 'sqlite' || (lang.includes('sqlite') && !lang.includes('python'))) {
    return {
      taskType: 'sql',
      label: 'SQL Query Sandbox',
      modeDescription: 'Interactive in-memory WebAssembly SQLite execution with table output.',
      supportsCodeSandbox: true,
      supportsPreview: false,
    };
  }

  if (lang === 'html' || lang === 'css') {
    return {
      taskType: 'html_css',
      label: lang === 'html' ? 'HTML & Layout Studio' : 'CSS & Responsive Preview',
      modeDescription: 'Live sandboxed HTML/CSS preview with rubric checklist verification.',
      supportsCodeSandbox: false,
      supportsPreview: true,
    };
  }

  if (
    lang === 'python 3' ||
    lang === 'python 3.10+' ||
    lang === 'python' ||
    lang === 'javascript' ||
    lang === 'c17' ||
    lang === 'c++17' ||
    lang === 'java 17' ||
    lang.includes('sqlite + python')
  ) {
    // Check if an individual non-coding level or trace exercise is strictly numerical
    if (
      promptLower.includes('calculate') &&
      promptLower.includes('complexity') &&
      !level.starter
    ) {
      return {
        taskType: 'numerical',
        label: 'Numerical & Trace Verification',
        modeDescription: 'Step-by-step calculation and complexity analysis.',
        supportsCodeSandbox: false,
        supportsPreview: false,
      };
    }

    return {
      taskType: 'coding',
      label: `${level.language} Coding Sandbox`,
      modeDescription: 'Write, test, and verify implementation solutions.',
      supportsCodeSandbox: lang.startsWith('python') || lang === 'javascript',
      supportsPreview: false,
    };
  }

  if (
    lang.includes('react') ||
    lang.includes('node') ||
    lang.includes('docker') ||
    lang.includes('bash') ||
    level.id === 'S8' ||
    level.id === 'I6' ||
    level.id === 'I8' ||
    titleLower.includes('project') ||
    titleLower.includes('capstone') ||
    titleLower.includes('release')
  ) {
    return {
      taskType: 'project_based',
      label: 'Project & Architecture Build',
      modeDescription: 'Structured code/artifact submission and checklist verification.',
      supportsCodeSandbox: false,
      supportsPreview: false,
    };
  }

  if (
    level.id.startsWith('C') &&
    (levelTopics.includes('scheduling') ||
      levelTopics.includes('binary') ||
      levelTopics.includes('paging') ||
      promptLower.includes('throughput') ||
      promptLower.includes('turnaround') ||
      promptLower.includes('convert'))
  ) {
    return {
      taskType: 'numerical',
      label: 'Numerical & Trace Analysis',
      modeDescription: 'Structured computation, scheduling, or memory calculation task.',
      supportsCodeSandbox: false,
      supportsPreview: false,
    };
  }

  if (
    lang.includes('design') ||
    lang.includes('evaluation') ||
    lang.includes('security') ||
    lang.includes('interview') ||
    level.id === 'I3' ||
    level.id === 'I4' ||
    level.id === 'I5' ||
    level.id === 'I7' ||
    titleLower.includes('design') ||
    titleLower.includes('security')
  ) {
    return {
      taskType: 'system_design',
      label: 'System & Engineering Analysis',
      modeDescription: 'Structured design reasoning, trade-offs, and evidence verification.',
      supportsCodeSandbox: false,
      supportsPreview: false,
    };
  }

  return {
    taskType: 'system_design',
    label: 'Technical Analysis Task',
    modeDescription: 'Structured written solution and verification checklist.',
    supportsCodeSandbox: false,
    supportsPreview: false,
  };
}
