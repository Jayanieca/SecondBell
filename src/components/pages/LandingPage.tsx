import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Map,
  Route,
  Sparkles,
} from 'lucide-react';
import {
  getRoute,
  levels,
  levelsById,
  roles,
  worlds,
} from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { HeroFantasyScene } from '../artwork/HeroFantasyScene';
import { StepIllustration } from '../artwork/StepIllustrations';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';
import { LandingShowcase } from './LandingShowcase';

interface LandingPageProps {
  user: UserProfile;
  onUpdateUser: (updater: (prev: UserProfile) => UserProfile) => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Create Your Character',
    desc: 'Pick your explorer look and select one of six computing career paths without altering academic difficulty.',
  },
  {
    num: '02',
    title: 'Discover Your Skill Level',
    desc: 'Take a non-punitive route diagnostic to check foundational topics while leaving untouched areas neutral.',
  },
  {
    num: '03',
    title: 'Identify Your Skill Gaps',
    desc: 'See unassessed, conceptual, and practical evidence side by side with the earliest unmet prerequisite.',
  },
  {
    num: '04',
    title: 'Explore Skill Worlds',
    desc: 'Travel through six fantasy-tech worlds covering programming, DSA, core systems, software, AI, and internships.',
  },
  {
    num: '05',
    title: 'Complete Quests and Projects',
    desc: 'Clear 5-MCQ concept checks, practice 3 coding exercises, defeat boss rubrics, and draft capstone builds.',
  },
  {
    num: '06',
    title: 'Build Your Skill Passport',
    desc: 'Assemble an honest, timestamped local record of passed quizzes, self-reviewed challenges, and project drafts.',
  },
] as const;

const CAREER_DISPLAY_NAMES: Record<string, string> = {
  'Web developer': 'Web Developer',
  'AI/ML engineer': 'AI/ML Engineer',
  'Embedded developer': 'Embedded Systems Developer',
  'Cloud engineer': 'Cloud Engineer',
  'Software developer': 'Software Developer',
  'Defensive security analyst': 'Defensive Security Analyst',
};

export function LandingPage({ user, onUpdateUser }: LandingPageProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const activeRoute = getRoute(user.role);

  const getWorldSkillsSummary = (levelIds: string[]) => {
    const titles = levelIds
      .slice(0, 3)
      .map((id) => levelsById[id]?.title)
      .filter(Boolean);
    return titles.join(' · ');
  };

  return (
    <div className="space-y-20 pb-12">
      {/* 2. HERO SECTION (~90% initial desktop viewport) */}
      <section
        id="hero"
        className="relative grid min-h-[84vh] items-center gap-8 overflow-hidden rounded-[22px] border border-[#A8B3CF]/20 bg-[#10182B] shadow-2xl lg:min-h-[88vh] lg:grid-cols-[1.05fr_1.15fr]"
      >
        {/* Left Copy */}
        <div className="relative z-10 flex flex-col justify-center px-6 py-12 sm:px-10 lg:py-16 lg:pl-14 lg:pr-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#64F4C3]/30 bg-[#17223B]/90 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64F4C3]">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            <span>YOUR SKILL ADVENTURE STARTS HERE</span>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl xl:text-[62px] xl:leading-[1.05]">
            Don’t just learn skills.
            <br />
            <span className="sb-gradient-text">Level up</span> through them.
          </h1>

          <p className="mt-5 max-w-[520px] text-base leading-relaxed text-[#A8B3CF] sm:text-lg">
            Discover your strengths, overcome skill gaps and build internship-ready
            technical skills through an interactive learning adventure.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/character')}
            >
              <span>Start Your Adventure</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/worlds')}
            >
              <Map className="h-4 w-4 text-[#22D3EE]" />
              <span>Explore Skill Worlds</span>
            </Button>
          </div>
        </div>

        {/* Right Layered Fantasy Landscape */}
        <div className="relative h-[340px] w-full sm:h-[420px] lg:h-full lg:min-h-[540px]">
          <HeroFantasyScene user={user} />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 lg:block"
            style={{
              background:
                'linear-gradient(90deg, #10182B 0%, rgba(16,24,43,0) 100%)',
            }}
          />
        </div>
      </section>

      {/* 3. PLATFORM OVERVIEW (Animated Counters) */}
      <section aria-label="Platform overview" className="space-y-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { target: worlds.length, label: 'Skill Worlds', accent: 'text-[#64F4C3]' },
            { target: levels.length, label: 'Learning Levels', accent: 'text-[#22D3EE]' },
            { target: 240, label: 'Knowledge Questions', accent: 'text-[#F8FAFC]' },
            { target: 144, label: 'Practical Challenges', accent: 'text-[#8B5CF6]' },
            { target: 48, label: 'Boss Battles', accent: 'text-[#FBBF24]' },
            { target: roles.length, label: 'Career Paths', accent: 'text-[#64F4C3]' },
          ].map((item) => (
            <div
              key={item.label}
              className="sb-card p-5 transition-colors hover:border-[#22D3EE]/35"
            >
              <div className={`font-mono text-3xl font-bold ${item.accent}`}>
                <AnimatedCounter target={item.target} />
              </div>
              <div className="mt-1.5 font-mono text-xs uppercase tracking-wider text-[#A8B3CF]">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. HOW IT WORKS (Connected 6-Step Journey) */}
      <section id="how-it-works" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
            How It Works
          </span>
          <h2 className="mt-2 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Six connected steps from Level 1 to internship readiness
          </h2>
        </div>

        <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step, idx) => (
            <div
              key={step.num}
              className="sb-card relative flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22D3EE]/40"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-lg border border-[#64F4C3]/30 bg-[#17223B] px-2.5 py-1 font-mono text-xs font-bold text-[#64F4C3]">
                    STEP {step.num}
                  </span>
                  <StepIllustration stepIndex={idx} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#F8FAFC]">{step.title}</h3>
                <p className="mt-2 mb-0 text-sm text-[#A8B3CF]">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. EXPLORE THE SIX WORLDS */}
      <section id="worlds" className="scroll-mt-24 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
              Explore The Six Worlds
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              Master core computing domains one realm at a time
            </h2>
          </div>

          <Button variant="secondary" onClick={() => navigate('/worlds')}>
            <Compass className="h-4 w-4 text-[#22D3EE]" />
            Open Interactive Atlas
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {worlds.map((world, idx) => {
            const worldXp = world.levelIds.reduce(
              (sum, id) => sum + (levelsById[id]?.xp ?? 0),
              0
            );
            const skillsPreview = getWorldSkillsSummary(world.levelIds);
            return (
              <div
                key={world.name}
                className="group sb-card flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-[#64F4C3]/45"
              >
                <div className="relative h-48 w-full overflow-hidden">
                  <WorldLandscape worldIndex={idx} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10182B] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-lg border border-[#F8FAFC]/15 bg-[#080D1A]/80 px-2.5 py-1 font-mono text-xs font-semibold text-[#64F4C3] backdrop-blur-sm">
                    {world.levelIds.length} levels
                  </span>
                  <span className="absolute top-3 right-3 rounded-lg bg-[#080D1A]/80 px-2.5 py-1 font-mono text-xs font-semibold text-[#FBBF24] backdrop-blur-sm">
                    {worldXp.toLocaleString()} XP
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#F8FAFC] group-hover:text-[#64F4C3] transition-colors">
                      {world.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A8B3CF]">
                      <strong className="font-mono text-[#F8FAFC]">Main skills:</strong>{' '}
                      {skillsPreview}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#A8B3CF]/10">
                    <Button
                      variant="secondary"
                      className="w-full justify-between"
                      onClick={() => navigate(`/worlds/${idx}`)}
                    >
                      <span>Explore {world.name}</span>
                      <ArrowRight className="h-4 w-4 text-[#64F4C3]" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FEATURE SHOWCASE */}
      <section id="features" className="scroll-mt-24 space-y-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
            Feature Showcase
          </span>
          <h2 className="mt-2 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Every system built for real student progress
          </h2>
          <p className="mt-2 mb-0 text-sm text-[#A8B3CF] sm:text-base">
            Switch between the seven core modules below to interact with live previews
            connected directly to your explorer state and curriculum database.
          </p>
        </div>

        <LandingShowcase user={user} onUpdateUser={onUpdateUser} />
      </section>

      {/* 7. CAREER PATHS (6 Selectable Paths) */}
      <section id="careers" className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Career Paths
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              Select your destination across six engineering tracks
            </h2>
          </div>

          <Button variant="primary" onClick={() => navigate('/roadmap')}>
            <Route className="h-4 w-4" />
            Open Full Roadmap
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((roleKey) => {
            const routeInfo = getRoute(roleKey);
            const selected = user.role === roleKey;
            const totalRouteXp = routeInfo.sequence.reduce(
              (sum, id) => sum + (levelsById[id]?.xp ?? 0),
              0
            );
            return (
              <button
                key={roleKey}
                type="button"
                onClick={() => {
                  onUpdateUser((prev) => ({ ...prev, role: roleKey }));
                  showToast(
                    'Career Path Selected',
                    `${CAREER_DISPLAY_NAMES[roleKey] ?? roleKey} (${routeInfo.sequence.length} levels)`,
                    'success'
                  );
                }}
                className={`sb-card flex flex-col justify-between p-5 text-left transition-all ${
                  selected
                    ? 'sb-glow-border bg-[#14203B]'
                    : 'hover:border-[#22D3EE]/40 hover:bg-[#141E36]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#22D3EE]">
                      {routeInfo.sequence.length} LEVELS · {totalRouteXp.toLocaleString()} XP
                    </span>
                    {selected && (
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#64F4C3]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#F8FAFC]">
                    {CAREER_DISPLAY_NAMES[roleKey] ?? roleKey}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#A8B3CF]">
                    Capstone: {routeInfo.project}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#A8B3CF]/10 pt-3">
                  {routeInfo.sequence.slice(0, 5).map((lvlId) => (
                    <span
                      key={lvlId}
                      className="rounded-md bg-[#080D1A]/80 px-2 py-0.5 font-mono text-[11px] text-[#A8B3CF]"
                    >
                      {lvlId}
                    </span>
                  ))}
                  <span className="font-mono text-[11px] text-[#64F4C3]">
                    → I8
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="sb-surface flex flex-wrap items-center justify-between gap-4 p-5 text-sm">
          <div>
            <span className="font-mono text-xs text-[#64F4C3]">ACTIVE ROADMAP: </span>
            <strong className="text-[#F8FAFC]">
              {CAREER_DISPLAY_NAMES[user.role] ?? user.role}
            </strong>{' '}
            <span className="text-[#A8B3CF]">
              — {activeRoute.sequence.length} curated milestones ending in “
              {activeRoute.project}”
            </span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/projects')}>
            Inspect Capstone Requirements
          </Button>
        </div>
      </section>

      {/* 8. ABOUT SECTION */}
      <section
        id="about"
        className="scroll-mt-24 sb-card grid gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:items-center"
      >
        <div className="space-y-4">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
            Why SECOND BELL Exists
          </span>
          <h2 className="text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Built to end scattered studying and unclear internship paths
          </h2>
          <p className="text-sm leading-relaxed text-[#A8B3CF] sm:text-base">
            College computing students rarely struggle from a lack of tutorials—they
            struggle with scattered playlists, vague internship expectations, and the
            constant question of what to learn next.
          </p>
          <p className="m-0 text-sm leading-relaxed text-[#A8B3CF] sm:text-base">
            SECOND BELL replaces guesswork with one connected progression system:
            diagnose your baseline, follow prerequisite-ordered worlds, verify
            concepts with 5-question checks, write real solutions against concrete test
            cases, and document capstone projects you can actually explain in interviews.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              title: 'No Scattered Playlists',
              body: 'Every level pairs focused notes, worked traces, and vetted external references in prerequisite order.',
            },
            {
              title: 'Clear Role Targets',
              body: 'Six distinct career routes select only the milestones and capstone checks required for that discipline.',
            },
            {
              title: 'Actionable Gap Detection',
              body: 'Diagnostics pinpoint missing prerequisites by exact level ID instead of hiding behind vague percentages.',
            },
            {
              title: 'Learn → Assess → Build',
              body: 'Conceptual checks never substitute for practice—each level culminates in applied exercises and a boss rubric.',
            },
          ].map((card) => (
            <div key={card.title} className="sb-surface p-4">
              <h3 className="text-sm font-bold text-[#F8FAFC]">{card.title}</h3>
              <p className="mt-1.5 mb-0 text-xs text-[#A8B3CF]">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="sb-card sb-glow-border relative overflow-hidden px-6 py-12 text-center sm:px-12 sm:py-16">
        <div className="mx-auto max-w-2xl space-y-4">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
            Ready When You Are
          </span>
          <h2 className="text-3xl font-bold text-[#F8FAFC] sm:text-5xl">
            Every expert starts at Level 1.
          </h2>
          <p className="text-base text-[#A8B3CF] sm:text-lg">
            Your next skill is waiting to be unlocked.
          </p>
          <div className="pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() =>
                navigate(user.created ? `/quest/${user.last || 'P1'}` : '/character')
              }
            >
              <span>Begin Your Journey</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
