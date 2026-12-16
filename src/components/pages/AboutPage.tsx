import { useNavigate } from 'react-router-dom';
import { BookOpen, Compass, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { curriculum, getTotalAvailableXp, levels, roles, worlds } from '../../data/loadCurriculum';
import { Button } from '../ui/Button';

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <div className="sb-card border-[#64F4C3]/20 bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-4 sm:p-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
          About SECOND BELL · Track B
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#F8FAFC] break-words sm:text-4xl">
          Don’t just learn skills. Level up through them.
        </h1>
        <p className="mt-3 text-base text-[#A8B3CF]">
          SECOND BELL is a role-playing technical skill-development and internship preparation platform designed for
          college students across engineering and computing departments preparing for technical careers.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="sb-surface p-4">
            <Compass className="h-5 w-5 text-[#64F4C3]" />
            <h2 className="mt-2 text-base font-bold text-[#F8FAFC]">
              {worlds.length} Skill Worlds
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              From Programming Forest to Internship Citadel, covering {levels.length} structured levels.
            </p>
          </div>
          <div className="sb-surface p-4">
            <BookOpen className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="mt-2 text-base font-bold text-[#F8FAFC]">
              {getTotalAvailableXp().toLocaleString()} Total XP
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              47 levels award 150 XP each, and capstone level I8 awards 250 XP across {roles.length} career tracks.
            </p>
          </div>
          <div className="sb-surface p-4">
            <ShieldCheck className="h-5 w-5 text-[#FBBF24]" />
            <h2 className="mt-2 text-base font-bold text-[#F8FAFC]">
              Verified Learning Evidence
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              Quiz scores, coding practice, and project drafts are tracked transparently across cloud accounts or guest sessions without fabricated certificates.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="sb-card p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#F8FAFC]">The Problem & Target Audience</h2>
          <p className="text-sm text-[#A8B3CF]">
            Many engineering students struggle to bridge the gap between abstract academic coursework and practical internship readiness. SECOND BELL addresses this by turning fundamental computing education into an engaging fantasy-tech quest.
          </p>
          <p className="text-sm text-[#A8B3CF]">
            Target audience: Undergraduate computer science, engineering, and IT students seeking structured, self-paced technical mastery and portfolio evidence.
          </p>
        </section>

        <section className="sb-card p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#F8FAFC]">Educational Approach & Gamification</h2>
          <p className="text-sm text-[#A8B3CF]">
            Every level follows a rigorous four-pillar sequence: Structured Study Notes, Conceptual Knowledge Quests (5 MCQs), Practical Coding Exercises, and Boss Battle challenges.
          </p>
          <p className="text-sm text-[#A8B3CF]">
            Gamification elements (XP, Player Ranks, Badges, Character Customization, and Project Arena) reward consistent practice without compromising academic depth.
          </p>
        </section>
      </div>

      <section className="sb-card p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-[#F8FAFC]">Responsible AI & Limitations</h2>
        <p className="text-sm text-[#A8B3CF]">
          The integrated AI Mentor (NOVA) and AI Roadmap Coach use advanced generative models to provide context-aware hints, explanations, and practice prompts. AI responses are designed to guide learning without bypassing academic verification or awarding unearned XP.
        </p>
        <div className="rounded-xl border border-[#FBBF24]/30 bg-[#141E33] p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-[#FBBF24] shrink-0 mt-0.5" />
          <div className="text-xs text-[#A8B3CF]">
            <strong className="text-[#F8FAFC]">Platform Scope:</strong> Signed-in students synchronise progress via Firebase Authentication and Cloud Firestore, while guest sessions persist locally in the browser. Second Bell does not issue accredited academic diplomas or guarantee employment.
          </div>
        </div>
      </section>

      <section className="sb-card p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-[#F8FAFC]">Curriculum Progression Rules</h2>
        <div className="space-y-3">
          {curriculum.rules.map((rule, idx) => (
            <div
              key={idx}
              className="flex gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/60 p-4"
            >
              <span className="font-mono text-xs font-bold text-[#64F4C3]">
                0{idx + 1}
              </span>
              <p className="m-0 text-sm text-[#F8FAFC]">{rule}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="sb-card p-6 text-center space-y-3">
        <div className="font-mono text-xs uppercase tracking-wider text-[#22D3EE]">Project Attribution</div>
        <p className="text-base font-semibold text-[#F8FAFC]">
          Designed and developed by M. Jayanieca
        </p>
        <p className="text-xs text-[#A8B3CF] max-w-xl mx-auto">
          Developed as part of an AI website generation internship task for InAmigos Foundation. (Note: Second Bell is an independent educational demonstration project and is not an official product of InAmigos Foundation).
        </p>
      </section>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 justify-center">
        <Button variant="primary" className="w-full sm:w-auto" onClick={() => navigate('/character')}>
          <Sparkles className="h-4 w-4" />
          Customize Character
        </Button>
        <Button variant="secondary" className="w-full sm:w-auto" onClick={() => navigate('/worlds')}>
          Explore World Map
        </Button>
        <Button variant="ghost" className="w-full sm:w-auto" onClick={() => navigate('/dashboard')}>
          Open Dashboard
        </Button>
      </div>
    </div>
  );
}
