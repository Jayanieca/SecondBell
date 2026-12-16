import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Play,
  Radar,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CAREER_ROLE_BLUEPRINTS,
  findDiagnosticQuestionById,
  getAllRolePracticalCandidates,
  getRoleBlueprint,
  selectDiagnosticAssessment,
} from '../../data/diagnosticBank';
import { roles } from '../../data/loadCurriculum';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../../hooks/useUserProfile';
import type {
  DiagnosticAttemptRecord,
  DiagnosticDraft,
  DiagnosticPracticalItem,
  DiagnosticPracticalRecord,
  DiagnosticQuestionItem,
  StudentBackground,
  UserProfile,
} from '../../types/curriculum';
import {
  computeRoleCoveragePercentage,
  evaluateRoleSkills,
} from '../../utils/skillEvaluation';
import { RoleIllustration } from '../artwork/RoleIllustration';
import { AssessmentResultsDashboard } from '../assessment/AssessmentResultsDashboard';
import { AssessmentRunner } from '../assessment/AssessmentRunner';
import { PracticalCheckpointModal } from '../assessment/PracticalCheckpointModal';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';

interface SkillAssessmentPageProps {
  user: UserProfile;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onSaveBackground: (bg: StudentBackground) => void;
  onSaveDraft: (draft: DiagnosticDraft | null) => void;
  onSubmitAttempt: (attempt: DiagnosticAttemptRecord) => void;
  onPassPractical: (levelId: string, exerciseIdx: number) => void;
  onPassBoss: (levelId: string, cleared: boolean) => void;
  onRecordQuizScore: (levelId: string, score: number, total?: number) => void;
}

const LANGUAGE_CHOICES = [
  'Python',
  'JavaScript',
  'C',
  'C++',
  'Java',
  'SQL',
  'HTML/CSS',
  'Bash',
];

type AssessmentViewMode = 'entry' | 'setup' | 'running' | 'results';

export function SkillAssessmentPage({
  user,
  onUpdateProfile,
  onSaveBackground,
  onSaveDraft,
  onSubmitAttempt,
  onPassPractical,
  onPassBoss,
  onRecordQuizScore,
}: SkillAssessmentPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const fromOnboarding = Boolean(
    (location.state as { fromOnboarding?: boolean } | null)?.fromOnboarding
  );
  const hasPreselectedCareer = user.created;
  const hasSavedHistory = (user.diagnosticHistory ?? []).length > 0;
  const [viewMode, setViewMode] = useState<AssessmentViewMode>(
    fromOnboarding && !user.diagnosticDraft && !hasSavedHistory ? 'setup' : 'entry'
  );
  const [showCareerGridInSetup, setShowCareerGridInSetup] = useState<boolean>(
    !hasPreselectedCareer
  );
  const [selectedRole, setSelectedRole] = useState<string>(user.role);
  const [background, setBackground] = useState<StudentBackground>(
    user.studentBackground
  );
  const [department, setDepartment] = useState<string>(user.department);
  const [yearOfStudy, setYearOfStudy] = useState<string>(user.yearOfStudy);

  const [sessionQuestions, setSessionQuestions] = useState<DiagnosticQuestionItem[]>([]);
  const [sessionPracticals, setSessionPracticals] = useState<DiagnosticPracticalItem[]>([]);
  const [activeDraft, setActiveDraft] = useState<DiagnosticDraft | null>(null);

  const [checkpointLevelId, setCheckpointLevelId] = useState<string | null>(null);

  const activeBlueprint = useMemo(
    () => getRoleBlueprint(selectedRole),
    [selectedRole]
  );

  const startNewAssessment = () => {
    onUpdateProfile((prev) => ({
      ...prev,
      role: selectedRole,
      department,
      yearOfStudy,
    }));
    onSaveBackground(background);

    const { questions, practicals } = selectDiagnosticAssessment(
      selectedRole,
      background,
      user.diagnosticAnsweredQuestionIds ?? []
    );

    const freshDraft: DiagnosticDraft = {
      role: selectedRole,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      currentStepIndex: 0,
      questionIds: questions.map((q) => q.questionId),
      practicalIds: practicals.map((p) => p.practicalId),
      answers: {},
      skippedIds: [],
      flaggedIds: [],
      practicalResults: {},
      elapsedSeconds: 0,
    };

    onSaveDraft(freshDraft);
    setSessionQuestions(questions);
    setSessionPracticals(practicals);
    setActiveDraft(freshDraft);
    setViewMode('running');
  };

  const resumeSavedDraft = () => {
    const draft = user.diagnosticDraft;
    if (!draft) return;

    const restoredQs = draft.questionIds
      .map((id) => findDiagnosticQuestionById(id))
      .filter((q): q is DiagnosticQuestionItem => Boolean(q));

    const practicalCandidates = getAllRolePracticalCandidates(draft.role);
    const restoredPracticals = draft.practicalIds
      .map((id) => practicalCandidates.find((p) => p.practicalId === id))
      .filter((p): p is DiagnosticPracticalItem => Boolean(p));

    setSelectedRole(draft.role);
    setSessionQuestions(restoredQs);
    setSessionPracticals(restoredPracticals);
    setActiveDraft(draft);
    setViewMode('running');
  };

  const handleCompleteAssessment = (payload: {
    answers: Record<string, number | null>;
    skippedIds: string[];
    flaggedIds: string[];
    practicalResults: Record<string, DiagnosticPracticalRecord>;
    elapsedSeconds: number;
  }) => {
    const responses = sessionQuestions.map((q) => {
      const selected = payload.answers[q.questionId] ?? null;
      const isSkipped =
        payload.skippedIds.includes(q.questionId) || selected === null;
      return {
        questionId: q.questionId,
        levelId: q.levelId,
        skillCategory: q.skillCategory,
        questionType: q.questionType,
        selectedOption: selected,
        skipped: isSkipped,
        flagged: payload.flaggedIds.includes(q.questionId),
        correct: !isSkipped && selected === q.answerIndex,
      };
    });

    const practicalList = sessionPracticals.map(
      (p) =>
        payload.practicalResults[p.practicalId] ?? {
          practicalId: p.practicalId,
          levelId: p.levelId,
          skillCategory: p.skillCategory,
          attempted: false,
          passed: false,
          status: 'Skipped',
        }
    );

    const draftAttempt: DiagnosticAttemptRecord = {
      attemptId: `diag-${Date.now()}`,
      role: selectedRole,
      submittedAt: new Date().toISOString(),
      elapsedSeconds: payload.elapsedSeconds,
      responses,
      practicalResults: practicalList,
      coveragePct: 0,
    };

    const previewUser: UserProfile = {
      ...user,
      role: selectedRole,
      diagnosticHistory: [draftAttempt, ...(user.diagnosticHistory ?? [])],
    };
    const evals = evaluateRoleSkills(previewUser, selectedRole);
    draftAttempt.coveragePct = computeRoleCoveragePercentage(evals).coveragePct;

    onSubmitAttempt(draftAttempt);
    setActiveDraft(null);
    setViewMode('results');
    showToast(
      'Assessment Evaluated',
      `Your ${activeBlueprint.displayName} skill profile and priority gaps are ready.`,
      'success'
    );
  };

  const toggleLanguage = (lang: string) => {
    setBackground((prev) => {
      const exists = prev.familiarLanguages.includes(lang);
      return {
        ...prev,
        familiarLanguages: exists
          ? prev.familiarLanguages.filter((l) => l !== lang)
          : [...prev.familiarLanguages, lang],
      };
    });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* 1. ASSESSMENT ENTRY PAGE */}
      {viewMode === 'entry' && (
        <div className="mx-auto max-w-5xl space-y-8">
          <section className="sb-card border-[#22D3EE]/25 bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-5 sm:p-10">
            <div className="max-w-2xl space-y-4">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
                Skill Assessment & Gap Detection
              </div>
              <h1 className="text-3xl font-bold text-[#F8FAFC] sm:text-5xl">
                Discover Your Skill Level
              </h1>
              <p className="text-base leading-relaxed text-[#A8B3CF]">
                Find your starting point, uncover hidden skill gaps and build a learning
                journey around your career goals.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="primary" size="lg" className="w-full sm:w-auto" onClick={() => setViewMode('setup')}>
                  <Target className="h-4 w-4" />
                  <span>Take Skill Assessment</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/worlds')}
                >
                  <Compass className="h-4 w-4 text-[#64F4C3]" />
                  <span>Explore Learning Worlds Directly</span>
                </Button>
              </div>
            </div>
          </section>

          {/* Resume Saved Draft OR Open Existing Results */}
          {(user.diagnosticDraft || hasSavedHistory) && (
            <div className="grid gap-4 md:grid-cols-2">
              {user.diagnosticDraft && (
                <div className="sb-card flex flex-col justify-between p-6">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                      Saved In-Progress Session
                    </div>
                    <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                      Resume {getRoleBlueprint(user.diagnosticDraft.role).displayName} Diagnostic
                    </h2>
                    <p className="mt-1.5 text-xs text-[#A8B3CF]">
                      Saved at step {user.diagnosticDraft.currentStepIndex + 1} · Last
                      updated {new Date(user.diagnosticDraft.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="gold" size="sm" onClick={resumeSavedDraft}>
                      <Play className="h-3.5 w-3.5" />
                      <span>Resume Saved Assessment</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSaveDraft(null)}
                    >
                      Discard Draft
                    </Button>
                  </div>
                </div>
              )}

              {hasSavedHistory && (
                <div className="sb-card flex flex-col justify-between p-6">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
                      Previous Results Available
                    </div>
                    <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                      View Skill Profile & Priority Gaps
                    </h2>
                    <p className="mt-1.5 text-xs text-[#A8B3CF]">
                      {user.diagnosticHistory.length} completed assessment
                      {user.diagnosticHistory.length === 1 ? '' : 's'} saved. Results
                      automatically update as you clear Coding Arena & Boss challenges.
                    </p>
                  </div>
                  <div className="mt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setViewMode('results')}
                    >
                      <Radar className="h-4 w-4 text-[#64F4C3]" />
                      <span>Open Results Dashboard</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3 Questions Answered Preview */}
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'What do I already know?',
                desc: 'Separate conceptual recall from practical execution across your chosen career track.',
              },
              {
                num: '02',
                title: 'What technical skills am I missing?',
                desc: 'Pinpoint missing foundations, practice gaps, and unassessed topics without guessing.',
              },
              {
                num: '03',
                title: 'What should I learn next?',
                desc: 'Follow a prioritised roadmap ordered by prerequisite dependencies and role readiness.',
              },
            ].map((item) => (
              <div key={item.num} className="sb-card p-5">
                <div className="font-mono text-xs font-bold text-[#22D3EE]">{item.num}</div>
                <h2 className="mt-1.5 text-base font-bold text-[#F8FAFC]">{item.title}</h2>
                <p className="mt-1.5 mb-0 text-xs text-[#A8B3CF]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. CAREER TARGET SELECTION & 3. OPTIONAL STUDENT BACKGROUND */}
      {viewMode === 'setup' && (
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={() => setViewMode('entry')}>
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            {hasSavedHistory && (
              <Button variant="secondary" size="sm" onClick={() => setViewMode('results')}>
                <Radar className="h-4 w-4 text-[#64F4C3]" />
                <span>View Current Results</span>
              </Button>
            )}
          </div>

          {/* Step A: Career Path (Pre-confirmed if selected in Character Studio) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
                  {hasPreselectedCareer && !showCareerGridInSetup
                    ? 'Step 1 · Career Target Synchronised'
                    : 'Step 1 · Select Career Target'}
                </div>
                <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  {hasPreselectedCareer && !showCareerGridInSetup
                    ? `${activeBlueprint.displayName} Diagnostic`
                    : 'Choose Your Target Internship Path'}
                </h1>
                <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
                  {hasPreselectedCareer && !showCareerGridInSetup
                    ? `Pre-loaded from ${user.name}'s Explorer Profile (${department} · ${yearOfStudy}). Start directly below or tailor background details.`
                    : 'Questions, practical checks, and skill gap priorities adapt specifically to your chosen career target.'}
                </p>
              </div>

              {hasPreselectedCareer && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowCareerGridInSetup((v) => !v)}
                >
                  <span>
                    {showCareerGridInSetup ? 'Keep Current Career Target' : 'Change Career Target'}
                  </span>
                </Button>
              )}
            </div>

            {hasPreselectedCareer && !showCareerGridInSetup ? (
              <div className="sb-card flex flex-col justify-between gap-4 border-[#64F4C3]/40 bg-gradient-to-br from-[#0F1B33] via-[#0B1222] to-[#060A14] p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <RoleIllustration role={selectedRole} className="h-20 w-28 shrink-0" />
                  <div>
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64F4C3]">
                      {user.exploringBeforeDeciding
                        ? 'Explorer Path Baseline Calibration'
                        : 'Active Career Target'}
                    </div>
                    <h2 className="m-0 text-lg font-bold text-[#F8FAFC]">
                      {user.exploringBeforeDeciding
                        ? `Foundation Explorer (${activeBlueprint.displayName} Calibration)`
                        : activeBlueprint.displayName}
                    </h2>
                    <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                      {activeBlueprint.skills.map((s) => s.skillName).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {user.diagnosticDraft && (
                    <Button variant="gold" size="lg" onClick={resumeSavedDraft}>
                      <Play className="h-4 w-4" />
                      <span>Resume Draft</span>
                    </Button>
                  )}
                  <Button variant="primary" size="lg" onClick={startNewAssessment}>
                    <Sparkles className="h-4 w-4" />
                    <span>Start Assessment Now</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {roles.map((roleKey) => {
                  const bp = CAREER_ROLE_BLUEPRINTS[roleKey];
                  if (!bp) return null;
                  const active = selectedRole === roleKey;
                  return (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => setSelectedRole(roleKey)}
                      className={`sb-card flex flex-col justify-between p-5 text-left transition-colors ${
                        active
                          ? 'border-[#64F4C3] bg-[#17223B]'
                          : 'hover:border-[#22D3EE]/50'
                      }`}
                    >
                      <div className="space-y-3">
                        <RoleIllustration role={roleKey} className="h-28 w-full" />

                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="m-0 text-lg font-bold text-[#F8FAFC]">
                              {bp.displayName}
                            </h2>
                            {active && (
                              <span className="font-mono text-xs font-bold text-[#64F4C3]">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#A8B3CF]">
                            {bp.description}
                          </p>
                        </div>

                        <div className="text-xs">
                          <div className="font-mono text-[11px] font-semibold text-[#22D3EE]">
                            Required Skills
                          </div>
                          <p className="mt-0.5 mb-0 text-[#F8FAFC]/90">
                            {bp.skills.map((s) => s.skillName).join(' · ')}
                          </p>
                        </div>

                        <div className="text-xs">
                          <div className="font-mono text-[11px] font-semibold text-[#A8B3CF]">
                            Relevant Worlds
                          </div>
                          <p className="mt-0.5 mb-0 text-[#A8B3CF]">
                            {bp.worldNames.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-[#A8B3CF]/15 pt-3 text-xs">
                        <span className="font-mono text-[11px] text-[#FBBF24]">Capstone:</span>{' '}
                        <span className="text-[#F8FAFC]">{bp.capstoneProject}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step B: Optional Student Background */}
          <section className="sb-card space-y-5 p-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Step 2 · Optional Student Background
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                Tailor Question Selection
              </h2>
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                All fields below are optional. Self-reported experience tunes which
                conceptual vs application questions appear first—it never automatically
                grants skill proficiency without verified answers.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="bg-dept"
                  className="block text-xs font-medium text-[#A8B3CF]"
                >
                  Department
                </label>
                <select
                  id="bg-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 text-xs text-[#F8FAFC] sm:min-h-[38px]"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bg-year"
                  className="block text-xs font-medium text-[#A8B3CF]"
                >
                  Year of study
                </label>
                <select
                  id="bg-year"
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 text-xs text-[#F8FAFC] sm:min-h-[38px]"
                >
                  {YEARS_OF_STUDY.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bg-exp"
                  className="block text-xs font-medium text-[#A8B3CF]"
                >
                  Previous programming experience
                </label>
                <select
                  id="bg-exp"
                  value={background.previousExperience}
                  onChange={(e) =>
                    setBackground((prev) => ({
                      ...prev,
                      previousExperience: e.target.value as StudentBackground['previousExperience'],
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 text-xs text-[#F8FAFC] sm:min-h-[38px]"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="none">No programming experience yet</option>
                  <option value="coursework">Introductory college coursework</option>
                  <option value="scripts">Built scripts or small programs</option>
                  <option value="projects_work">Internship or multi-file projects</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="bg-proj"
                  className="block text-xs font-medium text-[#A8B3CF]"
                >
                  Previous project experience
                </label>
                <select
                  id="bg-proj"
                  value={background.projectExperience}
                  onChange={(e) =>
                    setBackground((prev) => ({
                      ...prev,
                      projectExperience: e.target.value as StudentBackground['projectExperience'],
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 text-xs text-[#F8FAFC] sm:min-h-[38px]"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="none">None yet</option>
                  <option value="labs">Guided lab exercises only</option>
                  <option value="few_projects">1–2 personal or team projects</option>
                  <option value="production">3+ deployed or documented builds</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="bg-hours"
                  className="block text-xs font-medium text-[#A8B3CF]"
                >
                  Weekly learning availability
                </label>
                <select
                  id="bg-hours"
                  value={background.weeklyHours}
                  onChange={(e) =>
                    setBackground((prev) => ({
                      ...prev,
                      weeklyHours: e.target.value as StudentBackground['weeklyHours'],
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 text-xs text-[#F8FAFC] sm:min-h-[38px]"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="2-4">2–4 hours / week</option>
                  <option value="5-8">5–8 hours / week</option>
                  <option value="9-12">9–12 hours / week</option>
                  <option value="12+">12+ hours / week</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="bg-timeline"
                  className="block text-xs font-medium text-[#A8B3CF]"
                >
                  Target internship timeline
                </label>
                <select
                  id="bg-timeline"
                  value={background.internshipTimeline}
                  onChange={(e) =>
                    setBackground((prev) => ({
                      ...prev,
                      internshipTimeline: e.target.value as StudentBackground['internshipTimeline'],
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 text-xs text-[#F8FAFC] sm:min-h-[38px]"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="exploring">Exploring early</option>
                  <option value="3_months">Within 3 months</option>
                  <option value="6_months">3–6 months</option>
                  <option value="12_months">6–12 months</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-medium text-[#A8B3CF]">
                Familiar languages (optional)
              </div>
              <div className="flex flex-wrap gap-2">
                {LANGUAGE_CHOICES.map((lang) => {
                  const active = background.familiarLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleLanguage(lang)}
                      className={`min-h-[40px] rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors sm:min-h-[34px] ${
                        active
                          ? 'border-[#64F4C3] bg-[#64F4C3]/15 text-[#64F4C3]'
                          : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-4">
              <Button variant="ghost" onClick={() => navigate('/worlds')}>
                Skip Assessment & Explore Worlds
              </Button>
              <Button variant="primary" size="lg" onClick={startNewAssessment}>
                <Sparkles className="h-4 w-4" />
                <span>Start {activeBlueprint.displayName} Assessment</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </section>
        </div>
      )}

      {/* 4 & 5. DISTRACTION-FREE DIAGNOSTIC ASSESSMENT RUNNER */}
      {viewMode === 'running' && (
        <div className="mx-auto max-w-4xl space-y-4">
          <ContextualNovaTip context="assessment" />
          <AssessmentRunner
            role={selectedRole}
            questions={sessionQuestions}
            practicals={sessionPracticals}
            initialDraft={activeDraft}
            onSaveDraft={(draft) => onSaveDraft(draft)}
            onSaveAndExit={(draft) => {
              onSaveDraft(draft);
              setViewMode('entry');
              showToast(
                'Progress Saved',
                'Resume your diagnostic assessment anytime from this page.',
                'info'
              );
            }}
            onSubmitAssessment={handleCompleteAssessment}
          />
        </div>
      )}

      {/* 8. ASSESSMENT RESULTS DASHBOARD */}
      {viewMode === 'results' && (
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={() => setViewMode('entry')}>
              <ArrowLeft className="h-4 w-4" />
              <span>Assessment Home</span>
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="results-role-select" className="text-xs text-[#A8B3CF]">
                Role profile:
              </label>
              <select
                id="results-role-select"
                value={selectedRole}
                onChange={(e) => {
                  const next = e.target.value;
                  setSelectedRole(next);
                  onUpdateProfile((prev) => ({ ...prev, role: next }));
                }}
                className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#A8B3CF]/25 bg-[#10182B] px-3 py-1.5 text-xs text-[#F8FAFC] sm:min-h-[36px] sm:w-auto"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {CAREER_ROLE_BLUEPRINTS[r]?.displayName ?? r}
                  </option>
                ))}
              </select>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setViewMode('setup')}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>New Assessment</span>
              </Button>
            </div>
          </div>

          <AssessmentResultsDashboard
            user={user}
            targetRole={selectedRole}
            onRetakeAssessment={() => setViewMode('setup')}
            onAttemptCheckpoint={(lvlId) => setCheckpointLevelId(lvlId)}
          />
        </div>
      )}

      {/* 9. PRACTICAL CHECKPOINT MODAL */}
      <PracticalCheckpointModal
        open={Boolean(checkpointLevelId)}
        levelId={checkpointLevelId}
        user={user}
        onClose={() => setCheckpointLevelId(null)}
        onPassPractical={onPassPractical}
        onPassBoss={onPassBoss}
        onRecordQuiz={onRecordQuizScore}
      />
    </div>
  );
}
