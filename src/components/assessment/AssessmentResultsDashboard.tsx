import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  History,
  Radar,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { findDiagnosticQuestionById, getRoleBlueprint } from '../../data/diagnosticBank';
import { levelsById } from '../../data/loadCurriculum';
import type {
  DiagnosticAttemptRecord,
  SkillGapCategory,
  UserProfile,
} from '../../types/curriculum';
import { generateCareerRoadmap } from '../../utils/roadmapEngine';
import {
  computeRoleCoveragePercentage,
  detectSkillGaps,
  evaluateRoleSkills,
} from '../../utils/skillEvaluation';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { Button } from '../ui/Button';
import { InlinePaneFallback } from '../ui/LoadingSkeleton';

const SkillRadarChart = lazy(() =>
  import('./SkillRadarChart').then((m) => ({ default: m.SkillRadarChart }))
);

interface AssessmentResultsDashboardProps {
  user: UserProfile;
  targetRole?: string;
  onRetakeAssessment: () => void;
  onAttemptCheckpoint: (levelId: string) => void;
}

const GAP_BADGE_COLORS: Record<SkillGapCategory, string> = {
  Demonstrated: 'text-[#64F4C3] border-[#64F4C3]/35 bg-[#64F4C3]/10',
  'Needs practice': 'text-[#22D3EE] border-[#22D3EE]/35 bg-[#22D3EE]/10',
  'Needs revision': 'text-[#FBBF24] border-[#FBBF24]/35 bg-[#FBBF24]/10',
  'Missing foundation': 'text-[#FB7185] border-[#FB7185]/40 bg-[#FB7185]/10',
  'Not assessed': 'text-[#A8B3CF] border-[#A8B3CF]/25 bg-[#080D1A]',
};

export function AssessmentResultsDashboard({
  user,
  targetRole = user.role,
  onRetakeAssessment,
  onAttemptCheckpoint,
}: AssessmentResultsDashboardProps) {
  const navigate = useNavigate();
  const reviewRef = useRef<HTMLElement | null>(null);

  const blueprint = useMemo(() => getRoleBlueprint(targetRole), [targetRole]);
  const evaluations = useMemo(
    () => evaluateRoleSkills(user, targetRole),
    [user, targetRole]
  );
  const coverage = useMemo(
    () => computeRoleCoveragePercentage(evaluations),
    [evaluations]
  );
  const gaps = useMemo(() => detectSkillGaps(user, targetRole), [user, targetRole]);

  const roleHistory = useMemo(
    () => (user.diagnosticHistory ?? []).filter((h) => h.role === targetRole),
    [user.diagnosticHistory, targetRole]
  );
  const latestAttempt: DiagnosticAttemptRecord | undefined = roleHistory[0];
  const previousAttempt: DiagnosticAttemptRecord | undefined = roleHistory[1];

  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'skipped'>(
    'incorrect'
  );
  const [showFullCharts, setShowFullCharts] = useState<boolean>(true);

  const roadmapPlan = useMemo(
    () => generateCareerRoadmap(user, targetRole),
    [user, targetRole]
  );

  const strengths = gaps.filter((g) => g.category === 'Demonstrated');
  const priorityGaps = gaps.filter((g) => g.category !== 'Demonstrated');

  const reviewItems = useMemo(() => {
    if (!latestAttempt) return [];
    return latestAttempt.responses.filter((r) => {
      if (reviewFilter === 'incorrect') return !r.skipped && !r.correct;
      if (reviewFilter === 'skipped') return r.skipped;
      return true;
    });
  }, [latestAttempt, reviewFilter]);

  const hasAnyEvidence =
    roleHistory.length > 0 ||
    evaluations.some((e) => e.classification !== 'UNASSESSED');

  return (
    <div className="space-y-8 pb-10">
      {/* Header Summary Banner */}
      <section className="sb-card min-w-0 p-4 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
              Unified Results & Personalised Roadmap · {blueprint.displayName}
            </div>
            <h1 className="mt-1.5 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
              What You Know & Your Next Steps
            </h1>
            <p className="mt-2 mb-0 text-sm text-[#A8B3CF]">
              {hasAnyEvidence
                ? 'Your competency radar, verified strengths, priority skill gaps, and roadmap schedule are calculated together here—no separate setup required.'
                : 'No diagnostic assessment or verified coding evidence recorded for this role yet. Take the diagnostic or begin exploring worlds below.'}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
            <ContinueAdventureButton
              user={user}
              labelOverride="Begin My Personalised Journey"
            />
            {latestAttempt && (
              <Button
                variant="secondary"
                onClick={() =>
                  reviewRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                <CheckCircle2 className="h-4 w-4 text-[#22D3EE]" />
                <span>Review My Answers</span>
              </Button>
            )}
            <Button variant="secondary" onClick={onRetakeAssessment}>
              <RefreshCw className="h-4 w-4" />
              <span>{roleHistory.length > 0 ? 'Retake Assessment' : 'Take Assessment'}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* A & B: SKILL PROFILE RADAR + ROLE REQUIREMENT COVERAGE */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.9fr]">
        <section className="sb-card min-w-0 p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                <Radar className="h-4 w-4" />
                <span>A. Interactive Skill Profile</span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                {blueprint.displayName} Competency Radar
              </h2>
            </div>
          </div>

          <Suspense fallback={<InlinePaneFallback label="Rendering competency radar..." minHeight="300px" />}>
            <SkillRadarChart evaluations={evaluations} />
          </Suspense>
        </section>

        <section className="sb-card flex flex-col justify-between space-y-5 p-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
              B. Role Requirement Coverage
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-5xl font-bold text-[#F8FAFC] tabular-nums">
                {coverage.coveragePct}%
              </span>
              <span className="font-mono text-xs text-[#A8B3CF] tabular-nums">
                ({coverage.verifiedCount} of {coverage.totalCount} mapped skills)
              </span>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#080D1A]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#64F4C3] transition-all duration-500"
                style={{ width: `${Math.max(coverage.coveragePct > 0 ? 4 : 0, coverage.coveragePct)}%` }}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-4 text-xs text-[#A8B3CF]">
              <strong className="block text-[#F8FAFC]">How this percentage is calculated</strong>
              <p className="mt-1 mb-0 leading-relaxed">
                Formula: <span className="font-mono text-[#64F4C3]">verified_skills ÷ total_mapped_role_skills</span>. A skill counts toward coverage only when classified as <strong>Intermediate</strong> or <strong>Strong</strong> through consistent conceptual understanding combined with verified practical evidence—never from self-claims or a single MCQ.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#FBBF24]/25 bg-[#FBBF24]/10 p-3.5 text-xs text-[#FDE68A]">
            <strong>Note on Interpretation:</strong> This coverage score reflects
            completed curriculum skills for {blueprint.displayName}. It does not represent
            a prediction or guarantee of employment or internship selection.
          </div>
        </section>
      </div>

      {/* C. EXPANDABLE DETAILED SKILL COMPARISON CHART */}
      <section className="sb-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              C. Skill Breakdown
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
              Demonstrated Level vs Target Requirement
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFullCharts((v) => !v)}
          >
            {showFullCharts ? (
              <>
                <ChevronUp className="h-4 w-4" />
                <span>Compact View</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                <span>Show Breakdown</span>
              </>
            )}
          </Button>
        </div>

        {showFullCharts && (
          <div className="mt-4 space-y-4">
            {evaluations.map((skill) => {
              const gap = Math.max(0, skill.targetScore - skill.demonstratedScore);
              return (
                <div key={skill.skillName} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#F8FAFC]">{skill.skillName}</span>
                      <span className="text-[#A8B3CF]">·</span>
                      <span className="font-mono text-[#64F4C3]">{skill.classification}</span>
                      {skill.classification === 'UNASSESSED' && (
                        <span className="text-[#FBBF24]">· More assessment required.</span>
                      )}
                    </div>
                    <div className="font-mono text-[#A8B3CF] tabular-nums">
                      Demonstrated <strong className="text-[#F8FAFC]">{skill.demonstratedScore}%</strong>{' '}
                      / Target <strong className="text-[#22D3EE]">{skill.targetScore}%</strong>
                      {gap > 0 && (
                        <span className="ml-2 text-[#FBBF24]">(Gap: {gap}%)</span>
                      )}
                    </div>
                  </div>

                  <div
                    className="relative h-3 w-full overflow-hidden rounded-full bg-[#080D1A]"
                    role="progressbar"
                    aria-valuenow={skill.demonstratedScore}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${skill.skillName}: ${skill.demonstratedScore}% demonstrated vs ${skill.targetScore}% target`}
                  >
                    {/* Target marker */}
                    <div
                      className="absolute top-0 bottom-0 z-10 w-0.5 bg-[#22D3EE]"
                      style={{ left: `${skill.targetScore}%` }}
                      title={`Target requirement: ${skill.targetScore}%`}
                    />
                    {/* Demonstrated bar */}
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#22D3EE] to-[#64F4C3] transition-all duration-500"
                      style={{ width: `${skill.demonstratedScore}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* D. STRENGTHS & E. PRIORITY SKILL GAPS */}
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.35fr]">
        {/* D. Strengths */}
        <section className="sb-card p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
            <ShieldCheck className="h-4 w-4" />
            <span>D. Demonstrated Strengths ({strengths.length})</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">Verified Foundations</h2>

          {strengths.length > 0 ? (
            <div className="mt-4 space-y-3">
              {strengths.map((s) => (
                <div
                  key={s.skillName}
                  className="rounded-xl border border-[#64F4C3]/30 bg-[#0F2928]/45 p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-[#F8FAFC]">{s.skillName}</strong>
                    <span className="font-mono font-bold text-[#64F4C3]">
                      {s.classification}
                    </span>
                  </div>
                  <p className="mt-1.5 mb-0 text-[#A8B3CF]">{s.currentEvidence}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-4 text-xs text-[#A8B3CF]">
              No skills have reached Intermediate or Strong verified evidence yet. Passing a
              conceptual check paired with verified practical coding moves a skill here.
            </div>
          )}
        </section>

        {/* E. Priority Skill Gaps */}
        <section className="sb-card p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
            <AlertTriangle className="h-4 w-4" />
            <span>E. Priority Skill Gaps ({priorityGaps.length})</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
            Prioritised Learning Sequence
          </h2>

          {priorityGaps.length > 0 ? (
            <div className="mt-4 space-y-3.5">
              {priorityGaps.map((gap) => {
                const recLvl = levelsById[gap.recommendedLevelId];
                return (
                  <article
                    key={gap.skillName}
                    className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/80 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-mono text-[#A8B3CF]">
                          Priority #{gap.priorityRank}
                          {gap.downstreamCount > 0 && (
                            <span className="ml-2 text-[#22D3EE]">
                              · Unlocks {gap.downstreamCount} downstream topic
                              {gap.downstreamCount === 1 ? '' : 's'}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-0.5 text-base font-bold text-[#F8FAFC]">
                          {gap.skillName}
                        </h3>
                      </div>

                      <span
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                          GAP_BADGE_COLORS[gap.category]
                        }`}
                      >
                        {gap.category}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#A8B3CF]">
                      <strong className="text-[#F8FAFC]">Why it matters:</strong>{' '}
                      {gap.whyItMatters}
                    </p>
                    <p className="mt-1 text-xs text-[#A8B3CF]">
                      <strong className="text-[#F8FAFC]">Current evidence:</strong>{' '}
                      {gap.currentEvidence}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/10 pt-3">
                      <span className="font-mono text-xs text-[#64F4C3]">
                        Recommended: {gap.recommendedLevelId} · {recLvl?.title}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate(`/quest/${gap.recommendedLevelId}`)}
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Start Quest</span>
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onAttemptCheckpoint(gap.recommendedLevelId)}
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                          <span>Practical Checkpoint</span>
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-[#64F4C3]/35 bg-[#0F2928]/45 p-5 text-sm text-[#64F4C3]">
              Every mapped requirement for {blueprint.displayName} has verified practical and
              conceptual evidence! Continue to your Capstone in Project Arena.
            </div>
          )}
        </section>
      </div>

      {/* E2. UNIFIED PERSONALISED ROADMAP PREVIEW */}
      <section className="sb-card border-[#22D3EE]/30 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              <Route className="h-4 w-4" />
              <span>Personalised Roadmap Preview · {roadmapPlan.roleDisplayName}</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
              Ordered Next Quests ({roadmapPlan.summary.completedCount}/{roadmapPlan.summary.requiredCount} Verified)
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              Top-priority route steps ordered strictly by prerequisites and detected gaps ({roadmapPlan.schedule.totalEstimatedRemainingHours} est. hrs remaining).
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/roadmap')}>
            <Route className="h-4 w-4 text-[#22D3EE]" />
            <span>View Full Roadmap</span>
          </Button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {roadmapPlan.remainingNodes.slice(0, 4).map((node) => (
            <button
              key={node.level.id}
              type="button"
              onClick={() => navigate(`/quest/${node.level.id}`)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                node.status === 'current'
                  ? 'border-[#64F4C3]/60 bg-[#0D1E2E]/90 hover:border-[#64F4C3]'
                  : 'border-[#A8B3CF]/15 bg-[#080D1A]/80 hover:border-[#22D3EE]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="font-bold text-[#64F4C3]">#{node.order} · {node.level.id}</span>
                <span className="tabular-nums text-[#FBBF24]">~{node.estimatedRemainingHours}h</span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-[#F8FAFC]">{node.level.title}</div>
              <div className="mt-1 text-[11px] text-[#A8B3CF]">
                {node.status === 'current'
                  ? 'Recommended starting quest'
                  : node.unmetPrerequisites.length > 0
                  ? `After ${node.unmetPrerequisites.join(', ')}`
                  : node.gapCategory}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* F. QUESTION REVIEW */}
      {latestAttempt && (
        <section ref={reviewRef} className="sb-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                F. Diagnostic Question Review
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                Explanations & Associated Quests
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-1">
              {(
                [
                  { id: 'incorrect', label: 'Incorrect' },
                  { id: 'skipped', label: 'Skipped' },
                  { id: 'all', label: 'All Questions' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[32px] ${
                    reviewFilter === tab.id
                      ? 'bg-[#17223B] text-[#64F4C3]'
                      : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {reviewItems.length > 0 ? (
            <div className="mt-4 space-y-3">
              {reviewItems.map((resp) => {
                const q = findDiagnosticQuestionById(resp.questionId);
                const lvl = levelsById[resp.levelId];
                if (!q) return null;
                return (
                  <div
                    key={resp.questionId}
                    className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[#22D3EE]">
                        {resp.questionId} · {resp.skillCategory} · {lvl?.title}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          resp.skipped
                            ? 'text-[#FBBF24]'
                            : resp.correct
                            ? 'text-[#64F4C3]'
                            : 'text-[#FB7185]'
                        }`}
                      >
                        {resp.skipped
                          ? 'Skipped (Unassessed)'
                          : resp.correct
                          ? 'Correct'
                          : 'Needs Review'}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-[#F8FAFC]">{q.question}</p>

                    {!resp.skipped && resp.selectedOption !== null && !resp.correct && (
                      <p className="mt-1 text-[#FDA4AF]">
                        Your choice: {q.options[resp.selectedOption]}
                      </p>
                    )}

                    <p className="mt-1 text-[#64F4C3]">
                      Correct answer: {q.options[q.answerIndex]}
                    </p>
                    <p className="mt-1 text-[#A8B3CF]">{q.explanation}</p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/10 pt-2.5">
                      <div className="flex flex-wrap gap-3">
                        {q.sources.slice(0, 2).map((src) => (
                          <a
                            key={src}
                            href={src}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#22D3EE] hover:underline"
                          >
                            <span>Resource</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/quest/${resp.levelId}`)}
                      >
                        Study {resp.levelId}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 mb-0 text-xs text-[#A8B3CF]">
              No {reviewFilter === 'all' ? '' : reviewFilter} items in your latest attempt.
            </p>
          )}
        </section>
      )}

      {/* ASSESSMENT HISTORY & COMPARISON OVER TIME */}
      {roleHistory.length > 0 && (
        <section className="sb-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
              <History className="h-4 w-4" />
              <span>Assessment History & Progress Over Time</span>
            </div>
            {previousAttempt && latestAttempt && (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#64F4C3]">
                <TrendingUp className="h-3.5 w-3.5" />
                Change since prior attempt:{' '}
                {coverage.coveragePct - previousAttempt.coveragePct >= 0 ? '+' : ''}
                {coverage.coveragePct - previousAttempt.coveragePct}% coverage
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2">
            {roleHistory.map((att, idx) => {
              const answered = att.responses.filter((r) => !r.skipped);
              const correct = answered.filter((r) => r.correct).length;
              const practicalPassed = att.practicalResults.filter((p) => p.passed).length;
              return (
                <div
                  key={att.attemptId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#F8FAFC]">
                      {idx === 0 ? 'Latest Attempt' : `Attempt #${roleHistory.length - idx}`}
                    </span>
                    <span className="mx-2 text-[#A8B3CF]">·</span>
                    <span className="font-mono text-[#A8B3CF]">
                      {new Date(att.submittedAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 font-mono tabular-nums">
                    <span className="text-[#22D3EE]">
                      {correct}/{answered.length} MCQs
                    </span>
                    <span className="text-[#64F4C3]">
                      {practicalPassed}/{att.practicalResults.length} Practicals
                    </span>
                    <span className="font-bold text-[#FBBF24]">{att.coveragePct}% snapshot</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* G. NEXT ACTION BAR */}
      <section className="sb-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="m-0 text-lg font-bold text-[#F8FAFC]">
            Ready to Start Your Personalised Journey?
          </h2>
          <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
            Your roadmap orders prerequisite milestones based on these verified gaps.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <ContinueAdventureButton
            user={user}
            labelOverride="Begin My Personalised Journey"
          />
          {latestAttempt && (
            <Button
              variant="secondary"
              onClick={() =>
                reviewRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              <CheckCircle2 className="h-4 w-4 text-[#22D3EE]" />
              <span>Review My Answers</span>
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/roadmap')}>
            <Route className="h-4 w-4 text-[#64F4C3]" />
            <span>View Full Roadmap</span>
          </Button>
          <Button variant="secondary" onClick={() => navigate('/worlds')}>
            <Compass className="h-4 w-4 text-[#64F4C3]" />
            <span>Explore Other Skills</span>
          </Button>
          <Button variant="ghost" onClick={onRetakeAssessment}>
            <RefreshCw className="h-4 w-4" />
            <span>Retake Assessment</span>
          </Button>
        </div>
      </section>
    </div>
  );
}
