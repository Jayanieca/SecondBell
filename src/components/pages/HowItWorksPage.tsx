import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Compass, ShieldCheck, Swords, UserPlus } from 'lucide-react';
import { curriculum, getEarnedXp, levels, roles, worlds } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { resolveNextAction } from '../../utils/journeyEngine';
import { Button } from '../ui/Button';

interface HowItWorksPageProps {
  user: UserProfile;
}

const STEP_DETAILS = [
  {
    num: '01',
    title: 'Create Your Character',
    summary: 'Shape your explorer profile, select an archetype, and pick a career track or explore freely.',
    points: [
      'Choose Explorer, Coder, or Cyber Knight presets or customise every detail.',
      'Your selected direction calibrates diagnostics and roadmaps—without locking you out of other worlds.',
      'You can start immediately as a guest or sign in to sync across devices.',
    ],
    accent: '#64F4C3',
    to: '/character',
    cta: 'Open Character Studio',
    Icon: UserPlus,
  },
  {
    num: '02',
    title: 'Discover Your Path',
    summary: 'Run an adaptive skill assessment to separate what you know from topics that need practice.',
    points: [
      'Skipping unfamiliar questions is encouraged so gaps route accurately into your plan.',
      'Your Skill Gap Analysis ranks priorities by downstream prerequisites and career relevance.',
      'The Career Roadmap arranges eligible levels around your weekly study schedule.',
    ],
    accent: '#22D3EE',
    to: '/assessment',
    cta: 'Take Skill Assessment',
    Icon: Compass,
  },
  {
    num: '03',
    title: 'Complete Quests',
    summary: 'Progress through 48 structured levels across six worlds using three verification gates.',
    points: [
      'Study structured notes, worked examples, and interactive visualisers.',
      'Pass the Knowledge Check (4/5+) and verify at least 2/3 hands-on Coding Arena exercises.',
      'Challenge the level Guardian Boss to earn verified XP in your ledger.',
    ],
    accent: '#8B5CF6',
    to: '/worlds',
    cta: 'Explore Skill Worlds',
    Icon: Swords,
  },
  {
    num: '04',
    title: 'Build Your Skill Passport',
    summary: 'Turn real verified mastery and practical projects into a clear portfolio record.',
    points: [
      'XP is recorded only when all three gates (quiz, practicals, boss) are genuinely verified.',
      'Document architecture decisions, testing evidence, and repositories in Project Arena.',
      'Export a clean print-ready Skill Passport showcasing demonstrated skills and completed tracks.',
    ],
    accent: '#FBBF24',
    to: '/passport',
    cta: 'View Skill Passport',
    Icon: ShieldCheck,
  },
];

export function HowItWorksPage({ user }: HowItWorksPageProps) {
  const navigate = useNavigate();
  const nextAction = resolveNextAction(user);
  const hasProgress = user.created || getEarnedXp(user) > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-10 pb-14">
      <header className="sb-card border-[#64F4C3]/20 bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-4 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#64F4C3]">
            How SECOND BELL Works
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC] break-words sm:text-5xl">
            Structured technical mastery, one verified quest at a time
          </h1>
          <p className="m-0 text-sm sm:text-base leading-relaxed text-[#A8B3CF]">
            SECOND BELL pairs an interactive learning universe with diagnostic calibration,
            hands-on coding challenges, and honest progress verification across {worlds.length} worlds
            and {levels.length} curriculum levels.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => navigate(hasProgress ? nextAction.to : '/character')}
            >
              <span>{hasProgress ? 'Continue Learning' : 'Start Your Journey'}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" className="w-full sm:w-auto" onClick={() => navigate('/worlds')}>
              <Compass className="h-4 w-4 text-[#64F4C3]" />
              <span>Explore Worlds</span>
            </Button>
          </div>
        </div>
      </header>

      <section aria-label="Four-stage learning progression" className="grid gap-6 md:grid-cols-2">
        {STEP_DETAILS.map((step) => {
          const Icon = step.Icon;
          return (
            <article key={step.num} className="sb-card flex flex-col justify-between p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl border"
                    style={{
                      borderColor: `${step.accent}55`,
                      backgroundColor: 'rgba(6, 12, 28, 0.9)',
                      color: step.accent,
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-sm font-bold" style={{ color: step.accent }}>
                    {step.num}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#F8FAFC]">{step.title}</h2>
                  <p className="mt-1.5 text-sm text-[#A8B3CF]">{step.summary}</p>
                </div>

                <ul className="m-0 list-none space-y-2 p-0 text-xs text-[#CBD5E1]">
                  {step.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: step.accent }}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-[#A8B3CF]/12 pt-4">
                <Button variant="secondary" size="sm" onClick={() => navigate(step.to)}>
                  <span>{step.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </article>
          );
        })}
      </section>

      <section className="sb-card space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              <BookOpen className="h-4 w-4" />
              <span>Progression &amp; Verification Rules</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
              Built around {roles.length} career tracks and honest verification
            </h2>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {curriculum.rules.map((rule, idx) => (
            <div
              key={idx}
              className="flex gap-3 rounded-xl border border-[#A8B3CF]/14 bg-[#0B1222]/85 p-4 text-sm text-[#CBD5E1]"
            >
              <span className="font-mono text-xs font-bold text-[#64F4C3]">
                0{idx + 1}
              </span>
              <p className="m-0">{rule}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
