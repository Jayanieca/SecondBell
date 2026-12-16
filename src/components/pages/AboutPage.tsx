import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Code2,
  Compass,
  FolderGit2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  curriculum,
  getTotalAvailableXp,
  levels,
  roles,
  worlds,
} from '../../data/loadCurriculum';
import { BrandLogo } from '../artwork/BellLogo';
import { Button } from '../ui/Button';

const APPROACH_PILLARS = [
  {
    step: '01',
    title: 'Learn',
    description:
      'Build mental models through structured study notes, concrete examples, and key technical terminology across 48 progressive levels.',
    icon: BookOpen,
    accent: 'text-[#48D6C5]',
  },
  {
    step: '02',
    title: 'Practise',
    description:
      'Test understanding with 5-question conceptual quests and 144 hands-on Coding Arena exercises backed by real input/output checks.',
    icon: Code2,
    accent: 'text-[#22D3EE]',
  },
  {
    step: '03',
    title: 'Apply',
    description:
      'Defeat 48 Boss Challenges and build capstone deliverables aligned to six distinct engineering and computing career tracks.',
    icon: FolderGit2,
    accent: 'text-[#E9B95F]',
  },
  {
    step: '04',
    title: 'Progress',
    description:
      'Track verifiable XP up to 7,300 total points, uncover skill gaps, and compile an honest Skill Passport without fabricated credentials.',
    icon: TrendingUp,
    accent: 'text-[#8B5CF6]',
  },
] as const;

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      {/* Hero Brand Statement */}
      <section className="sb-card border-[#E9B95F]/25 bg-gradient-to-br from-[#121936] via-[#0B1020] to-[#060A14] p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BrandLogo variant="horizontal" showTagline />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#48D6C5]">
            Official Platform Profile
          </span>
        </div>

        <h1 className="mt-6 font-[family-name:var(--font-brand)] text-2xl font-bold tracking-wide text-[#F5F3EC] break-words sm:text-4xl">
          Don&apos;t just learn skills.{' '}
          <span className="text-[#E9B95F]">Level up through them.</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#A7B0C4]">
          SECOND BELL is an interactive learning universe where students discover technical
          skills, complete practical quests and prepare for their future careers.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="sb-surface p-4">
            <Compass className="h-5 w-5 text-[#48D6C5]" />
            <h2 className="mt-2 text-base font-bold text-[#F5F3EC]">
              {worlds.length} Skill Worlds
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A7B0C4]">
              From Programming Forest to Internship Citadel across {levels.length} structured levels.
            </p>
          </div>
          <div className="sb-surface p-4">
            <BookOpen className="h-5 w-5 text-[#E9B95F]" />
            <h2 className="mt-2 text-base font-bold text-[#F5F3EC]">
              {getTotalAvailableXp().toLocaleString()} Max XP
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A7B0C4]">
              47 levels award 150 XP each, and capstone level I8 awards 250 XP across {roles.length} career routes.
            </p>
          </div>
          <div className="sb-surface p-4">
            <ShieldCheck className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="mt-2 text-base font-bold text-[#F5F3EC]">
              Verified Learning Evidence
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A7B0C4]">
              Quiz scores, coding checks, and project drafts remain transparent across cloud accounts or guest mode.
            </p>
          </div>
        </div>
      </section>

      {/* OUR STORY & OUR MISSION */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="sb-card p-6 space-y-3">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#48D6C5]">
            OUR STORY
          </div>
          <h2 className="text-xl font-bold text-[#F5F3EC]">
            Bridging Coursework and Technical Readiness
          </h2>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            Many computing and engineering students know syntax on paper yet feel unsure how to
            diagnose their real strengths or connect isolated lessons to internship-level tasks.
            SECOND BELL transforms scattered technical study into a coherent journey across six
            distinct worlds where every concept leads directly into practice.
          </p>
        </section>

        <section className="sb-card p-6 space-y-3">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E9B95F]">
            OUR MISSION
          </div>
          <h2 className="text-xl font-bold text-[#F5F3EC]">
            Structured, Engaging &amp; Accessible
          </h2>
          <p className="text-sm leading-relaxed text-[#F5F3EC]/95 font-medium">
            To make technical skill development more structured, engaging, personalised and
            accessible to students.
          </p>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            Whether a learner starts in guest mode or synchronises progress through an account,
            the platform keeps core learning materials readable while gating verified progression on
            honest practical mastery.
          </p>
        </section>
      </div>

      {/* OUR APPROACH */}
      <section className="sb-card p-6 sm:p-8 space-y-5">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#48D6C5]">
            OUR APPROACH
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[#F5F3EC]">
            Learn. Practise. Apply. Progress.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {APPROACH_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#A7B0C4]/15 bg-[#121A35]/75 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-bold text-[#F5F3EC]">
                    <Icon className={`h-4 w-4 ${pillar.accent}`} />
                    {pillar.title}
                  </span>
                  <span className="font-mono text-xs text-[#A7B0C4]/70">{pillar.step}</span>
                </div>
                <p className="m-0 text-xs leading-relaxed text-[#A7B0C4]">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* WHY SECOND BELL? */}
      <section className="sb-card p-6 sm:p-8 space-y-4">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
          WHY SECOND BELL?
        </div>
        <h2 className="text-xl font-bold text-[#F5F3EC]">
          Intentional Progression Without Artificial Shortcuts
        </h2>
        <p className="text-sm leading-relaxed text-[#A7B0C4]">
          Instead of passive video playlists or unearned badges, SECOND BELL pairs calibrated skill
          discovery, automated prerequisite guidance, interactive in-browser Python and SQL coding
          arenas, persistent NOVA AI study mentoring, and a factual Skill Passport ledger. Students
          always know what they have proven, what remains unassessed, and what to tackle next.
        </p>

        <div className="rounded-xl border border-[#E9B95F]/30 bg-[#141E33] p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-[#E9B95F] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-[#A7B0C4]">
            <strong className="text-[#F5F3EC]">Educational Scope:</strong> SECOND BELL uses a
            structured curriculum of {worlds.length} worlds, {levels.length} levels, 240 MCQs, 144
            exercises, and 48 boss challenges. It is designed as a self-paced technical learning
            platform and does not issue accredited diplomas or guarantee employment outcomes.
          </div>
        </div>
      </section>

      {/* Curriculum Progression Rules */}
      <section className="sb-card p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-[#F5F3EC]">Curriculum Progression Rules</h2>
        <div className="space-y-3">
          {curriculum.rules.map((rule, idx) => (
            <div
              key={idx}
              className="flex gap-3 rounded-xl border border-[#A7B0C4]/15 bg-[#17223B]/60 p-4"
            >
              <span className="font-mono text-xs font-bold text-[#48D6C5]">
                0{idx + 1}
              </span>
              <p className="m-0 text-sm text-[#F5F3EC]">{rule}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DEVELOPER */}
      <section className="sb-card border-[#E9B95F]/20 p-6 text-center space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#E9B95F]">
          DEVELOPER
        </div>
        <h2 className="text-xl font-bold text-[#F5F3EC]">M. Jayanieca</h2>
        <p className="m-0 text-sm font-medium text-[#48D6C5]">
          Designer and Developer of SECOND BELL
        </p>
        <p className="mx-auto max-w-xl text-xs leading-relaxed text-[#A7B0C4]">
          Created as an independent educational technology platform project during an AI website
          generation internship task for InAmigos Foundation. Note: InAmigos Foundation does not
          own, operate, or formally endorse SECOND BELL.
        </p>
      </section>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 justify-center">
        <Button variant="primary" className="w-full sm:w-auto" onClick={() => navigate('/character')}>
          <Sparkles className="h-4 w-4" />
          Start Character Setup
        </Button>
        <Button variant="secondary" className="w-full sm:w-auto" onClick={() => navigate('/worlds')}>
          Explore World Map
        </Button>
        <Button variant="ghost" className="w-full sm:w-auto" onClick={() => navigate('/how-it-works')}>
          See How It Works
        </Button>
      </div>
    </div>
  );
}
