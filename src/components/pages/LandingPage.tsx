import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Code2,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Radar,
  Route,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { getNextEligibleQuest } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { getGuidedJourneyAction } from '../../utils/guidedJourney';
import { HeroFantasyScene } from '../artwork/HeroFantasyScene';
import { Button } from '../ui/Button';

interface LandingPageProps {
  user: UserProfile;
  onUpdateUser?: (updater: (prev: UserProfile) => UserProfile) => void;
}

export function LandingPage({ user }: LandingPageProps) {
  const navigate = useNavigate();
  const guided = getGuidedJourneyAction(user);
  const activeQuestId = user.last || getNextEligibleQuest(user) || 'P1';
  const reducedMotion = user.preferences.reducedMotion;

  const pathways = [
    {
      index: '01',
      title: 'Character & Career Track',
      detail: 'Customise your explorer and choose one of six engineering destinations.',
      to: '/character',
      icon: Sparkles,
      accent: '#64F4C3',
    },
    {
      index: '02',
      title: 'Skill Assessment',
      detail: 'Measure baseline knowledge without penalty on untouched topics.',
      to: '/assessment',
      icon: Target,
      accent: '#22D3EE',
    },
    {
      index: '03',
      title: 'Skill Gap Analysis',
      detail: 'Inspect conceptual versus practical evidence and unmet prerequisites.',
      to: '/gaps',
      icon: Radar,
      accent: '#38BDF8',
    },
    {
      index: '04',
      title: 'Personalised Roadmap',
      detail: 'Follow prerequisite-ordered weekly milestones built for your role.',
      to: '/roadmap',
      icon: Route,
      accent: '#8B5CF6',
    },
    {
      index: '05',
      title: 'Interactive World Map',
      detail: 'Explore six realms spanning programming, DSA, systems, AI, and internships.',
      to: '/worlds',
      icon: Map,
      accent: '#64F4C3',
    },
    {
      index: '06',
      title: 'Coding Arena',
      detail: `Practise real exercises and test cases inside ${activeQuestId}.`,
      to: `/arena/${activeQuestId}`,
      icon: Code2,
      accent: '#22D3EE',
    },
    {
      index: '07',
      title: 'Project Arena',
      detail: 'Build portfolio-ready capstone briefs aligned to internship criteria.',
      to: '/projects',
      icon: FolderGit2,
      accent: '#FBBF24',
    },
    {
      index: '08',
      title: 'AI Mentor NOVA',
      detail: 'Ask context-aware study questions anchored to your active quest.',
      to: '/mentor',
      icon: Bot,
      accent: '#8B5CF6',
    },
    {
      index: '09',
      title: 'Skill Passport',
      detail: 'Export verified quiz scores, coding completions, and project records.',
      to: '/passport',
      icon: ShieldCheck,
      accent: '#64F4C3',
    },
  ];

  return (
    <div className="space-y-24 pb-16">
      {/* 1. FULLSCREEN CINEMATIC HERO SECTION */}
      <section
        id="hero"
        className="relative grid min-h-[calc(100vh-6rem)] items-center gap-8 overflow-hidden rounded-[24px] border border-[#A8B3CF]/14 bg-[#0B1222]/75 px-6 py-10 backdrop-blur-md sm:px-10 lg:grid-cols-[1.05fr_1.15fr] lg:px-14 lg:py-12"
      >
        {/* Subtle hero rim highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-12 h-72 w-72 rounded-full opacity-25 blur-[95px]"
          style={{ background: 'radial-gradient(circle, #64F4C3 0%, transparent 70%)' }}
        />

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col justify-center"
        >
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#64F4C3]">
            Interactive Technical Skill Platform · 6 Worlds · 48 Levels
          </div>

          <h1
            className="mt-5 font-bold tracking-tight text-[#F8FAFC]"
            style={{ fontSize: 'clamp(2.35rem, 4.3vw, 3.95rem)', lineHeight: 1.07 }}
          >
            Don’t just learn skills.
            <br />
            <span className="sb-gradient-text">Level up</span> through them.
          </h1>

          <p className="mt-5 max-w-[520px] text-base leading-relaxed text-[#A8B3CF] sm:text-lg">
            Replace scattered tutorials with one connected progression system—diagnose
            foundations, explore technical worlds, defeat practical boss battles, and
            verify internship readiness.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(user.created ? guided.to : '/character')}
            >
              <span>{user.created ? guided.ctaLabel : 'Start Your Adventure'}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate(user.created ? '/dashboard' : '/worlds')}
            >
              {user.created ? (
                <>
                  <LayoutDashboard className="h-4 w-4 text-[#22D3EE]" />
                  <span>Open Dashboard</span>
                </>
              ) : (
                <>
                  <Map className="h-4 w-4 text-[#22D3EE]" />
                  <span>Explore Skill Worlds</span>
                </>
              )}
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#A8B3CF]/12 pt-5 text-xs text-[#A8B3CF]">
            <span>Prerequisite-ordered learning</span>
            <span className="text-[#A8B3CF]/40">·</span>
            <span>Real code & rubric challenges</span>
            <span className="text-[#A8B3CF]/40">·</span>
            <span>Private guest-local records</span>
          </div>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-[320px] w-full overflow-hidden rounded-[18px] border border-[#A8B3CF]/14 sm:h-[420px] lg:h-[520px]"
        >
          <HeroFantasyScene user={user} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-20 lg:block"
            style={{
              background: 'linear-gradient(90deg, rgba(11,18,34,0.85) 0%, rgba(11,18,34,0) 100%)',
            }}
          />
        </motion.div>
      </section>

      {/* 2. INTERACTIVE NAVIGATION PATHWAYS TO MAJOR FEATURES */}
      <section id="pathways" className="scroll-mt-24 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-6">
          <div className="max-w-2xl space-y-2">
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
              Interactive Navigation Pathways
            </div>
            <h2 className="text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
              Step directly into any part of the learning engine
            </h2>
          </div>

          <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
            <Compass className="h-4 w-4 text-[#64F4C3]" />
            <span>Workspace Overview</span>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pathways.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => navigate(item.to)}
                className="group sb-card flex flex-col justify-between p-5 text-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#22D3EE]/45 hover:bg-[#111B31]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#A8B3CF]/70">
                      {item.index}
                    </span>
                    <Icon
                      className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                      style={{ color: item.accent }}
                    />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#F8FAFC] transition-colors group-hover:text-[#64F4C3]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 mb-0 text-sm leading-relaxed text-[#A8B3CF]">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#A8B3CF]/10 pt-3 text-xs font-semibold text-[#A8B3CF] transition-colors group-hover:text-[#F8FAFC]">
                  <span>Open destination</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#64F4C3] transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. SHORT ABOUT SECTION */}
      <section
        id="about"
        className="scroll-mt-24 sb-card flex flex-col justify-between gap-8 p-6 sm:p-10 lg:flex-row lg:items-center"
      >
        <div className="max-w-2xl space-y-3">
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            About SECOND BELL
          </div>
          <h2 className="text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
            Built to replace scattered tutorials with measurable growth
          </h2>
          <p className="m-0 text-sm leading-relaxed text-[#A8B3CF] sm:text-base">
            SECOND BELL is an independent student platform engineered so computing
            learners can progress cleanly from fundamentals to internship-ready projects:
            study focused concepts, pass diagnostic checks, write real solutions, and
            keep an honest portfolio record in one place.
          </p>
        </div>

        <div className="shrink-0">
          <Button variant="secondary" size="lg" onClick={() => navigate('/about')}>
            <span>About the Project</span>
            <ArrowRight className="h-4 w-4 text-[#22D3EE]" />
          </Button>
        </div>
      </section>
    </div>
  );
}
