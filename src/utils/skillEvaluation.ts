import { getRoleBlueprint } from '../data/diagnosticBank';
import {
  getMissingPrerequisites,
  getRoute,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levelsById,
} from '../data/loadCurriculum';
import type {
  DiagnosticAttemptRecord,
  SkillClassification,
  SkillEvaluationRecord,
  SkillGapCategory,
  SkillGapItem,
  UserProfile,
} from '../types/curriculum';

function countDownstreamDependents(levelIds: string[], routeSequence: string[]): number {
  const targetSet = new Set(levelIds);
  const dependents = new Set<string>();

  let added = true;
  while (added) {
    added = false;
    for (const id of routeSequence) {
      if (targetSet.has(id) || dependents.has(id)) continue;
      const lvl = levelsById[id];
      if (!lvl) continue;
      const depsOnGroup = lvl.requires.some(
        (req) => targetSet.has(req) || dependents.has(req)
      );
      if (depsOnGroup) {
        dependents.add(id);
        added = true;
      }
    }
  }

  return dependents.size;
}

/**
 * Evaluates each required skill for the target career path independently using:
 * - Unique diagnostic questions answered (preventing duplicate inflation)
 * - Diagnostic practical tasks
 * - Verified level quizzes, Coding Arena completions, and Boss clears
 */
export function evaluateRoleSkills(
  user: UserProfile,
  targetRole = user.role,
  specificAttempt?: DiagnosticAttemptRecord
): SkillEvaluationRecord[] {
  const blueprint = getRoleBlueprint(targetRole);
  const attempts = specificAttempt
    ? [specificAttempt]
    : (user.diagnosticHistory ?? []).filter((a) => a.role === targetRole);

  const latestAttempt = attempts[0] ?? null;

  return blueprint.skills.map((skill) => {
    const levelSet = new Set(skill.levelIds);
    const uniqueQuestions = new Map<
      string,
      { correct: boolean; difficulty: string; skipped: boolean }
    >();

    // Collect responses chronologically (oldest -> newest so latest unique answer stands,
    // without inflating attempt count via repeated question IDs)
    const chronological = [...attempts].reverse();
    for (const att of chronological) {
      for (const resp of att.responses) {
        if (resp.skillCategory === skill.skillName || levelSet.has(resp.levelId)) {
          uniqueQuestions.set(resp.questionId, {
            correct: resp.correct,
            difficulty: resp.questionType === 'application' ? 'Application' : 'Recall',
            skipped: resp.skipped,
          });
        }
      }
    }

    // Legacy single-item quick diagnostic fallback if no full attempt exists for those levels
    if (!specificAttempt) {
      for (const lvlId of skill.levelIds) {
        const legacyDiag = user.diagnostics[lvlId];
        if (legacyDiag && legacyDiag !== 'skipped') {
          const qId = `${lvlId}-Q1`;
          if (!uniqueQuestions.has(qId)) {
            uniqueQuestions.set(qId, {
              correct: legacyDiag === 'correct',
              difficulty: 'Recall',
              skipped: false,
            });
          }
        }
      }
    }

    let questionsAttempted = 0;
    let questionsSkipped = 0;
    let correctAnswers = 0;
    const questionIds: string[] = [];
    const difficultiesSet = new Set<string>();

    for (const [qId, meta] of uniqueQuestions.entries()) {
      if (meta.skipped) {
        questionsSkipped += 1;
      } else {
        questionsAttempted += 1;
        questionIds.push(qId);
        difficultiesSet.add(meta.difficulty);
        if (meta.correct) correctAnswers += 1;
      }
    }

    // Practical diagnostic evidence
    let diagPracticalAttempted = 0;
    let diagPracticalPassed = 0;
    const seenPracticals = new Set<string>();
    for (const att of attempts) {
      for (const pr of att.practicalResults) {
        if (
          (pr.skillCategory === skill.skillName || levelSet.has(pr.levelId)) &&
          !seenPracticals.has(pr.practicalId)
        ) {
          seenPracticals.add(pr.practicalId);
          if (pr.attempted) diagPracticalAttempted += 1;
          if (pr.passed) diagPracticalPassed += 1;
        }
      }
    }

    // Curriculum progression evidence (Quizzes, Coding Arena, Bosses)
    let quizPassedLevels = 0;
    let arenaExercisesPassed = 0;
    let verifiedLevelsCount = 0;
    let bossClearedCount = 0;

    for (const lvlId of skill.levelIds) {
      if (hasPassedQuiz(lvlId, user)) quizPassedLevels += 1;
      arenaExercisesPassed += user.practiceDone[lvlId]?.length ?? 0;
      if (user.bossCleared[lvlId]) bossClearedCount += 1;
      if (isLevelCompleted(lvlId, user)) verifiedLevelsCount += 1;
    }

    const totalPracticalAttempted =
      diagPracticalAttempted + (arenaExercisesPassed > 0 ? arenaExercisesPassed : 0);
    const totalPracticalPassed = diagPracticalPassed + arenaExercisesPassed;

    const evidenceSources: string[] = [];
    if (questionsAttempted > 0) evidenceSources.push('Diagnostic Assessment');
    if (diagPracticalAttempted > 0) evidenceSources.push('Diagnostic Practical');
    if (quizPassedLevels > 0) evidenceSources.push('Level Quizzes');
    if (arenaExercisesPassed > 0 || bossClearedCount > 0) evidenceSources.push('Coding Arena & Boss');
    if (verifiedLevelsCount > 0) evidenceSources.push('Verified Levels');

    const totalEvidencePoints =
      questionsAttempted +
      quizPassedLevels * 2 +
      totalPracticalPassed * 2 +
      verifiedLevelsCount * 3;

    const accuracy =
      questionsAttempted > 0 ? correctAnswers / questionsAttempted : 0;

    let classification: SkillClassification = 'UNASSESSED';
    let demonstratedScore = 0;

    if (totalEvidencePoints === 0) {
      classification = 'UNASSESSED';
      demonstratedScore = 0;
    } else if (
      verifiedLevelsCount >= 1 &&
      (totalPracticalPassed >= 2 || bossClearedCount >= 1) &&
      (questionsAttempted === 0 || accuracy >= 0.75)
    ) {
      // Strong requires verified practical demonstrations + consistent understanding (never 1 MCQ!)
      classification =
        totalEvidencePoints >= 6 &&
        (verifiedLevelsCount >= skill.levelIds.length || totalPracticalPassed >= 3)
          ? 'STRONG'
          : 'INTERMEDIATE';
      demonstratedScore = classification === 'STRONG' ? 92 : 76;
    } else if (
      totalPracticalPassed >= 1 &&
      ((questionsAttempted >= 2 && accuracy >= 0.7) || quizPassedLevels >= 1)
    ) {
      classification = 'INTERMEDIATE';
      demonstratedScore = 72;
    } else if (
      (questionsAttempted >= 2 && accuracy >= 0.5) ||
      quizPassedLevels >= 1 ||
      (questionsAttempted === 1 && correctAnswers === 1)
    ) {
      // Never promote single MCQ above DEVELOPING
      classification = 'DEVELOPING';
      demonstratedScore = Math.min(58, 35 + Math.round(accuracy * 22));
    } else {
      classification = 'BEGINNER';
      demonstratedScore = Math.max(15, Math.round(accuracy * 30));
    }

    const confidence: 'Low' | 'Medium' | 'High' =
      totalPracticalPassed >= 2 || verifiedLevelsCount >= 1
        ? 'High'
        : questionsAttempted >= 2 || quizPassedLevels >= 1 || totalPracticalPassed >= 1
        ? 'Medium'
        : 'Low';

    return {
      skillName: skill.skillName,
      levelIds: skill.levelIds,
      questionsAttempted,
      questionsSkipped,
      correctAnswers,
      questionIds,
      difficulties: [...difficultiesSet],
      practicalAttempted: totalPracticalAttempted,
      practicalPassed: totalPracticalPassed,
      evidenceSources,
      assessedAt: latestAttempt?.submittedAt ?? null,
      confidence,
      classification,
      demonstratedScore,
      targetScore: skill.targetScore,
    };
  });
}

export function computeRoleCoveragePercentage(
  evaluations: SkillEvaluationRecord[]
): {
  coveragePct: number;
  verifiedCount: number;
  totalCount: number;
} {
  const totalCount = evaluations.length;
  if (totalCount === 0) {
    return { coveragePct: 0, verifiedCount: 0, totalCount: 0 };
  }
  const verifiedCount = evaluations.filter(
    (e) => e.classification === 'STRONG' || e.classification === 'INTERMEDIATE'
  ).length;
  return {
    coveragePct: Math.round((verifiedCount / totalCount) * 100),
    verifiedCount,
    totalCount,
  };
}

/**
 * Categorizes each role skill into Demonstrated, Needs revision, Needs practice,
 * Missing foundation, or Not assessed, ordered by prerequisite leverage + career impact.
 */
export function detectSkillGaps(
  user: UserProfile,
  targetRole = user.role,
  specificAttempt?: DiagnosticAttemptRecord
): SkillGapItem[] {
  const blueprint = getRoleBlueprint(targetRole);
  const route = getRoute(targetRole);
  const evaluations = evaluateRoleSkills(user, targetRole, specificAttempt);

  const items: SkillGapItem[] = blueprint.skills.map((spec, idx) => {
    const evalRec = evaluations[idx];
    const primaryLevelId =
      spec.levelIds.find((id) => !isLevelCompleted(id, user)) ?? spec.levelIds[0];
    const downstreamCount = countDownstreamDependents(spec.levelIds, route.sequence);
    const missingReqs = spec.levelIds.some(
      (id) => getMissingPrerequisites(id, user).length > 0
    );

    const anyQuizOk = spec.levelIds.some((id) => hasPassedQuiz(id, user));
    const anyPracticeOk = spec.levelIds.some((id) => hasCompletedPractice(id, user));

    let category: SkillGapCategory;
    if (
      evalRec.classification === 'STRONG' ||
      evalRec.classification === 'INTERMEDIATE'
    ) {
      category = 'Demonstrated';
    } else if (evalRec.classification === 'UNASSESSED') {
      category = 'Not assessed';
    } else if (
      evalRec.classification === 'BEGINNER' &&
      (downstreamCount >= 2 || !missingReqs)
    ) {
      category = 'Missing foundation';
    } else if (
      (evalRec.classification === 'DEVELOPING' && (anyQuizOk || evalRec.correctAnswers > 0)) &&
      !anyPracticeOk &&
      evalRec.practicalPassed === 0
    ) {
      category = 'Needs practice';
    } else {
      category = 'Needs revision';
    }

    const severityWeight =
      category === 'Missing foundation'
        ? 45
        : category === 'Needs revision'
        ? 35
        : category === 'Needs practice'
        ? 25
        : category === 'Not assessed'
        ? 18
        : 0;

    // Foundational prerequisite leverage gets significant weight so upstream blockers rank first
    const priorityScore =
      category === 'Demonstrated'
        ? 0
        : severityWeight + downstreamCount * 6 + (missingReqs ? 0 : 10);

    let currentEvidence = 'More assessment required.';
    if (evalRec.classification !== 'UNASSESSED') {
      const parts: string[] = [];
      if (evalRec.questionsAttempted > 0) {
        parts.push(
          `${evalRec.correctAnswers}/${evalRec.questionsAttempted} diagnostic items`
        );
      }
      if (evalRec.questionsSkipped > 0) {
        parts.push(`${evalRec.questionsSkipped} skipped`);
      }
      if (evalRec.practicalPassed > 0) {
        parts.push(`${evalRec.practicalPassed} practicals verified`);
      }
      if (evalRec.evidenceSources.length > 0) {
        parts.push(`Sources: ${evalRec.evidenceSources.join(', ')}`);
      }
      currentEvidence =
        parts.length > 0 ? parts.join(' · ') : 'More assessment required.';
      if (evalRec.confidence === 'Low') {
        currentEvidence += ' · More assessment required.';
      }
    }

    return {
      skillName: spec.skillName,
      category,
      classification: evalRec.classification,
      priorityRank: 0,
      priorityScore,
      whyItMatters: spec.whyItMatters,
      currentEvidence,
      recommendedLevelId: primaryLevelId,
      downstreamCount,
      evaluation: evalRec,
    };
  });

  const sorted = [...items].sort((a, b) => b.priorityScore - a.priorityScore);
  sorted.forEach((item, i) => {
    item.priorityRank = i + 1;
  });

  return sorted;
}
