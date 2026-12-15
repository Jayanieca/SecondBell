import { useNavigate } from 'react-router-dom';
import { BookOpen, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { curriculum, getTotalAvailableXp, levels, roles, worlds } from '../../data/loadCurriculum';
import { Button } from '../ui/Button';

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-8">
      <div className="sb-card p-6 sm:p-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
          About SECOND BELL · Track B
        </span>
        <h1 className="mt-2 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
          Don’t just learn skills. Level up through them.
        </h1>
        <p className="mt-3 text-base text-[#A8B3CF]">
          SECOND BELL is a role-playing technical skill-development platform designed for
          college students across engineering and computing departments preparing for
          internships.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="sb-surface p-4">
            <Compass className="h-5 w-5 text-[#64F4C3]" />
            <h2 className="mt-2 text-base font-bold text-[#F8FAFC]">
              {worlds.length} Skill Worlds
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              From Programming Forest to Internship Citadel, covering {levels.length} structured
              levels.
            </p>
          </div>
          <div className="sb-surface p-4">
            <BookOpen className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="mt-2 text-base font-bold text-[#F8FAFC]">
              {getTotalAvailableXp().toLocaleString()} Total XP
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              47 levels award 150 XP each, and capstone level I8 awards 250 XP across{' '}
              {roles.length} career tracks.
            </p>
          </div>
          <div className="sb-surface p-4">
            <ShieldCheck className="h-5 w-5 text-[#FBBF24]" />
            <h2 className="mt-2 text-base font-bold text-[#F8FAFC]">
              Honest Local Evidence
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              Quiz scores, coding practice, and project drafts are tracked locally without
              fabricated certificates.
            </p>
          </div>
        </div>
      </div>

      <section className="sb-card p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#F8FAFC]">Curriculum Progression Rules</h2>
        <div className="mt-4 space-y-3">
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

      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => navigate('/character')}>
          <Sparkles className="h-4 w-4" />
          Customize Character
        </Button>
        <Button variant="secondary" onClick={() => navigate('/worlds')}>
          Explore World Map
        </Button>
        <Button variant="ghost" onClick={() => navigate('/dashboard')}>
          Open Dashboard
        </Button>
      </div>
    </div>
  );
}
