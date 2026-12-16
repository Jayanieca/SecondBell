import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import {
  ACHIEVEMENTS,
  PLAYER_RANKS,
  getEarnedXp,
  getMissingPrerequisites,
  getNextEligibleQuest,
  getPlayerRank,
  levels,
  levelsById,
  roles,
  validateCurriculum,
  worlds,
} from '../src/data/loadCurriculum';
import { CAREER_ROLE_BLUEPRINTS, getDiagnosticBankCount } from '../src/data/diagnosticBank';
import { PROJECT_CATALOG } from '../src/data/projectCatalog';
import { generateCareerRoadmap, resolveTransitivePrerequisites } from '../src/utils/roadmapEngine';
import { isExecutableTestCase, classifyLevelRuntime } from '../src/utils/isolatedRunner';
import { DEFAULT_PROFILE } from '../src/hooks/useUserProfile';
import type { UserProfile } from '../src/types/curriculum';

function makeBlankUser(role = 'Web developer'): UserProfile {
  return {
    ...structuredClone(DEFAULT_PROFILE),
    name: 'Audit Student',
    playerId: 'SB-AUDIT',
    role,
    created: true,
    onboardingState: {
      started: true,
      currentStep: 5,
      novaWelcomeSeen: true,
      updatedAt: '2026-01-15T12:00:00.000Z',
    },
    last: 'P1',
  };
}

interface LevelAuditRow {
  id: string;
  world: string;
  title: string;
  language: string;
  xp: number;
  requires: string[];
  quizCount: number;
  practiceCount: number;
  executablePracticeTests: number;
  executableBossTests: number;
  runtimeKind: string;
  reachableFromP1: boolean;
  hasCycle: boolean;
  issues: string[];
}

const rows: LevelAuditRow[] = [];
const globalErrors: string[] = [...validateCurriculum()];
const contentAccuracyWarnings: string[] = [];

const expectedWorldCounts: Record<string, number> = {
  'Programming Forest': 9,
  'DSA Mountains': 8,
  'Core Systems Kingdom': 7,
  'Software Builder City': 8,
  'AI Dimension': 8,
  'Internship Citadel': 8,
};

for (const w of worlds) {
  if (w.levelIds.length !== expectedWorldCounts[w.name]) {
    globalErrors.push(`World ${w.name} expected ${expectedWorldCounts[w.name]} levels, got ${w.levelIds.length}`);
  }
}

// Check DAG reachability across all 48 levels
const completedSet = new Set<string>();
const simUser = makeBlankUser();
let progress = true;
while (progress) {
  progress = false;
  for (const lvl of levels) {
    if (completedSet.has(lvl.id)) continue;
    const missing = getMissingPrerequisites(lvl.id, simUser);
    if (missing.length === 0) {
      completedSet.add(lvl.id);
      simUser.scores[lvl.id] = 5;
      simUser.practiceDone[lvl.id] = [0, 1];
      simUser.bossCleared[lvl.id] = true;
      progress = true;
    }
  }
}
if (completedSet.size !== 48) {
  globalErrors.push(`Only ${completedSet.size}/48 levels reachable via prerequisites!`);
}

// Check XP math
const standard47Xp = levels.filter((l) => l.id !== 'I8').reduce((s, l) => s + l.xp, 0);
const i8Xp = levelsById['I8']?.xp ?? 0;
if (standard47Xp !== 7050) globalErrors.push(`Standard 47 levels XP expected 7050, got ${standard47Xp}`);
if (i8Xp !== 250) globalErrors.push(`I8 XP expected 250, got ${i8Xp}`);
if (getEarnedXp(simUser) !== 7300) globalErrors.push(`Max earned XP expected 7300, got ${getEarnedXp(simUser)}`);

const seenTitles = new Map<string, string>();
const seenQuestionTexts = new Map<string, string>();

for (const lvl of levels) {
  const issues: string[] = [];
  const rt = classifyLevelRuntime(lvl);

  if (!lvl.id || !lvl.world || !lvl.title) issues.push('Missing id/world/title');
  if (seenTitles.has(lvl.title.toLowerCase())) {
    issues.push(`Duplicate title with ${seenTitles.get(lvl.title.toLowerCase())}`);
  }
  seenTitles.set(lvl.title.toLowerCase(), lvl.id);

  if (!lvl.objective || lvl.objective.trim().length < 10) issues.push('Empty/short objective');
  if (!lvl.topics || lvl.topics.trim().length < 3) issues.push('Missing topics');
  if (!lvl.notes || lvl.notes.length < 2) {
    issues.push(`Expected >=2 study notes, got ${lvl.notes?.length ?? 0}`);
  } else {
    for (const note of lvl.notes) {
      if (!note?.trim() || note.trim().length < 10) issues.push(`Short/empty note in ${lvl.id}`);
    }
  }
  if (!lvl.example || lvl.example.trim().length < 10) {
    issues.push('Missing technical example');
  }

  // Quiz validation
  if (!lvl.quiz || lvl.quiz.length !== 5) {
    issues.push(`Expected 5 MCQs, found ${lvl.quiz?.length ?? 0}`);
  } else {
    lvl.quiz.forEach((q, qi) => {
      if (!q.question?.trim()) issues.push(`Q${qi + 1} empty question`);
      if (!Array.isArray(q.options) || q.options.length < 3) {
        issues.push(`Q${qi + 1} fewer than 3 options`);
      } else {
        const uniqueOpts = new Set(q.options.map((o) => o.trim()));
        if (uniqueOpts.size !== q.options.length) {
          issues.push(`Q${qi + 1} has duplicate options`);
        }
      }
      if (typeof q.answerIndex !== 'number' || q.answerIndex < 0 || q.answerIndex >= (q.options?.length ?? 0)) {
        issues.push(`Q${qi + 1} invalid answerIndex ${q.answerIndex}`);
      }
      if (!q.explanation?.trim() || q.explanation.trim().length < 10) {
        issues.push(`Q${qi + 1} empty/short explanation`);
      }
      const qKey = q.question.trim().toLowerCase();
      if (seenQuestionTexts.has(qKey)) {
        contentAccuracyWarnings.push(`${lvl.id} Q${qi + 1} duplicates question from ${seenQuestionTexts.get(qKey)}`);
      }
      seenQuestionTexts.set(qKey, `${lvl.id} Q${qi + 1}`);
    });
  }

  // Practice validation
  let execPracTests = 0;
  if (!lvl.practice || lvl.practice.length !== 3) {
    issues.push(`Expected 3 practical exercises, found ${lvl.practice?.length ?? 0}`);
  } else {
    lvl.practice.forEach((ex, ei) => {
      if (!ex.name?.trim() || !ex.task?.trim()) issues.push(`Practice ${ei + 1} missing name/task`);
      if (!ex.hint?.trim()) issues.push(`Practice ${ei + 1} missing hint`);
      if (!ex.solution?.trim()) issues.push(`Practice ${ei + 1} missing solution`);
      if (!ex.tests || ex.tests.length === 0) {
        issues.push(`Practice ${ei + 1} missing test cases`);
      } else {
        for (const t of ex.tests) {
          if (rt.runtimeKind !== 'compiled-manual' && rt.runtimeKind !== 'non-coding' && !t.expected?.trim()) {
            issues.push(`Practice ${ei + 1} has test with empty expected output`);
          }
          if (isExecutableTestCase(t, rt.runtimeKind, lvl.id)) execPracTests++;
        }
      }
      if (/\btodo\b|placeholder|coming soon|\btbd\b/i.test(ex.task)) {
        issues.push(`Practice ${ei + 1} appears to contain placeholder text`);
      }
    });
  }

  // Boss validation
  let execBossTests = 0;
  if (!lvl.boss || !lvl.boss.name?.trim() || !lvl.boss.task?.trim()) {
    issues.push('Missing boss challenge');
  } else {
    if (!lvl.boss.hint?.trim()) issues.push('Boss missing hint');
    if (!lvl.boss.solution?.trim()) issues.push('Boss missing solution');
    if (!lvl.boss.tests || lvl.boss.tests.length === 0) {
      issues.push('Boss missing test cases');
    } else {
      for (const t of lvl.boss.tests) {
        if (rt.runtimeKind !== 'compiled-manual' && rt.runtimeKind !== 'non-coding' && !t.expected?.trim()) {
          issues.push('Boss test has empty expected');
        }
        if (isExecutableTestCase(t, rt.runtimeKind, lvl.id)) execBossTests++;
      }
    }
  }

  // Sources validation
  if (!lvl.sources || lvl.sources.length === 0) {
    issues.push('Missing learning sources/resources');
  } else {
    for (const s of lvl.sources) {
      if (!s?.trim()) {
        issues.push(`Empty source reference in ${lvl.id}`);
      }
    }
  }

  // Prerequisites check
  for (const req of lvl.requires) {
    if (!levelsById[req]) issues.push(`Unknown prerequisite ${req}`);
  }
  const { hasCycle } = resolveTransitivePrerequisites(lvl.id, roles[0]);
  if (hasCycle) issues.push('Circular prerequisite detected');

  rows.push({
    id: lvl.id,
    world: lvl.world,
    title: lvl.title,
    language: lvl.language ?? 'Non-coding',
    xp: lvl.xp,
    requires: lvl.requires,
    quizCount: lvl.quiz?.length ?? 0,
    practiceCount: lvl.practice?.length ?? 0,
    executablePracticeTests: execPracTests,
    executableBossTests: execBossTests,
    runtimeKind: rt.runtimeKind,
    reachableFromP1: completedSet.has(lvl.id),
    hasCycle,
    issues,
  });
}

// Execute JS worked solutions
let jsTested = 0;
let jsPassed = 0;
const jsFailures: string[] = [];

for (const lvl of levels) {
  if ((lvl.language ?? '').toLowerCase() !== 'javascript') continue;
  const allItems = [
    ...(lvl.practice ?? []).map((p, i) => ({ ...p, itemLabel: `${lvl.id} P${i + 1}` })),
    { ...lvl.boss, itemLabel: `${lvl.id} Boss` },
  ];
  for (const item of allItems) {
    for (const test of item.tests) {
      if (!isExecutableTestCase(test, 'javascript', lvl.id)) continue;
      jsTested++;
      try {
        const logs: string[] = [];
        const ctx = vm.createContext({
          console: { log: (...args: unknown[]) => logs.push(args.map(String).join(' ')) },
        });
        const wrapped = `${item.solution}\n;(${test.input});`;
        const out = vm.runInContext(wrapped, ctx, { timeout: 1000 });
        const actual = out === undefined ? logs.join('\n').trim() : (typeof out === 'string' ? out : JSON.stringify(out));
        const norm = (s: string) => s.trim().replace(/,\s+/g, ',').replace(/\s+/g, ' ').replace(/^['"]|['"]$/g, '');
        if (norm(actual) === norm(test.expected)) {
          jsPassed++;
        } else {
          jsFailures.push(`${item.itemLabel} [${test.input}]: expected ${test.expected}, got ${actual}`);
        }
      } catch (e) {
        jsFailures.push(`${item.itemLabel} [${test.input}]: ERROR ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }
}

// Execute Python worked solutions via python3
let pyTested = 0;
let pyPassed = 0;
const pyFailures: string[] = [];
let hasPython3 = false;
try {
  execFileSync('python3', ['--version'], { stdio: 'ignore' });
  hasPython3 = true;
} catch {
  hasPython3 = false;
}

if (hasPython3) {
  for (const lvl of levels) {
    const rt = classifyLevelRuntime(lvl);
    if (rt.runtimeKind !== 'python') continue;
    const allItems = [
      ...(lvl.practice ?? []).map((p, i) => ({ ...p, itemLabel: `${lvl.id} P${i + 1}` })),
      { ...lvl.boss, itemLabel: `${lvl.id} Boss` },
    ];
    for (const item of allItems) {
      const effectiveSolution =
        lvl.starter &&
        lvl.starter.includes('def chain') &&
        !item.solution.includes('def chain')
          ? `${lvl.starter}\n${item.solution}`
          : item.solution;
      for (const test of item.tests) {
        if (!isExecutableTestCase(test, 'python', lvl.id)) continue;
        pyTested++;
        const isExpr = /^(\(lambda|[a-zA-Z_][a-zA-Z0-9_.]*\s*\()/.test(test.input.trim());
        const script = `
import sys, io, json, builtins
_out = io.StringIO()
_lines = ${JSON.stringify(isExpr ? '' : test.input)}.splitlines()
_idx = [0]
def _fake_input(prompt=''):
    if prompt: _out.write(str(prompt))
    if _idx[0] < len(_lines):
        val = _lines[_idx[0]]; _idx[0] += 1; return val
    return ''
sys.stdout = _out
builtins.input = _fake_input
ns = {}
res = None
code = ${JSON.stringify(effectiveSolution)}
expr = ${JSON.stringify(isExpr ? test.input : '')}
exec(code, ns)
if expr:
    res = repr(eval(expr, ns))
sys.stdout = sys.__stdout__
print(json.dumps({'stdout': _out.getvalue(), 'result': res}))
`;
        try {
          const raw = execFileSync('python3', ['-c', script], { timeout: 2000, encoding: 'utf8' });
          const parsed = JSON.parse(raw) as { stdout: string; result: string | null };
          const actual = isExpr ? parsed.result ?? parsed.stdout : parsed.stdout;
          const norm = (s: string) => s.trim().replace(/\r\n/g, '\n').replace(/,\s+/g, ',').replace(/:\s+/g, ':').replace(/\s+/g, ' ');
          const normQuotes = (s: string) => s.replace(/'([^']*)'/g, '"$1"');
          const stripOuter = (s: string) => s.replace(/^['"]|['"]$/g, '');
          const na = norm(actual);
          const ne = norm(test.expected);
          if (na === ne || normQuotes(na) === normQuotes(ne) || stripOuter(na) === stripOuter(ne)) {
            pyPassed++;
          } else {
            pyFailures.push(`${item.itemLabel} [${test.input}]: expected ${test.expected}, got ${actual}`);
          }
        } catch (e) {
          pyFailures.push(`${item.itemLabel} [${test.input}]: ERROR ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }
}

// Check all 6 career roadmaps
const routeAudit: string[] = [];
for (const role of roles) {
  const u = makeBlankUser(role);
  const plan = generateCareerRoadmap(u, role);
  const eligibleFirst = getNextEligibleQuest(u);
  if (plan.hasCycle) globalErrors.push(`Roadmap for ${role} detected cycle!`);
  if (!levelsById[eligibleFirst]) globalErrors.push(`Next eligible quest ${eligibleFirst} invalid for ${role}`);
  routeAudit.push(`${role}: ${plan.summary.requiredCount} required levels, ${plan.summary.totalRouteXp} route XP, starts at ${eligibleFirst}, I8 requires ${getMissingPrerequisites('I8', u).length} levels`);
}

const blueprintRoles = Object.keys(CAREER_ROLE_BLUEPRINTS);
if (blueprintRoles.length !== 6) {
  globalErrors.push(`Expected 6 diagnostic role blueprints, got ${blueprintRoles.length}`);
}

const summary = {
  curriculumErrors: globalErrors,
  totalLevels: levels.length,
  totalQuizzes: levels.reduce((s, l) => s + l.quiz.length, 0),
  totalPractices: levels.reduce((s, l) => s + l.practice.length, 0),
  totalBosses: levels.filter((l) => Boolean(l.boss?.name)).length,
  totalRoutes: roles.length,
  standard47Xp,
  i8Xp,
  maxXp: getEarnedXp(simUser),
  ranksCount: PLAYER_RANKS.length,
  maxRankAt7300: getPlayerRank(7300).title,
  achievementsCount: ACHIEVEMENTS.length,
  diagnosticQuestionsCount: getDiagnosticBankCount(),
  projectCatalogCount: PROJECT_CATALOG.length,
  jsExecuted: { tested: jsTested, passed: jsPassed, failures: jsFailures },
  pythonExecuted: { available: hasPython3, tested: pyTested, passed: pyPassed, failures: pyFailures },
  routeAudit,
  levelsWithIssues: rows.filter((r) => r.issues.length > 0),
  contentAccuracyWarnings,
  rows,
};

fs.writeFileSync('/tmp/curriculum-audit.json', JSON.stringify(summary, null, 2));
console.log('Curriculum audit complete.');
console.log('Global errors:', globalErrors.length);
if (globalErrors.length) console.log(globalErrors);
console.log('Levels with structural issues:', summary.levelsWithIssues.length);
if (summary.levelsWithIssues.length) console.log(summary.levelsWithIssues);
console.log('Content warnings:', contentAccuracyWarnings.length);
if (contentAccuracyWarnings.length) console.log(contentAccuracyWarnings);
console.log('JS worked solution execution:', summary.jsExecuted);
console.log('Python worked solution execution:', summary.pythonExecuted);
console.log('Route audit:\n' + routeAudit.join('\n'));
