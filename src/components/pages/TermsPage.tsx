import { AlertCircle, BookCheck, FileCode2, Scale } from 'lucide-react';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="sb-card border-[#E9B95F]/25 p-6 sm:p-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E9B95F]">
          Terms of Use
        </span>
        <h1 className="mt-2 font-[family-name:var(--font-brand)] text-2xl font-bold text-[#F5F3EC] sm:text-4xl">
          Educational Usage &amp; Platform Scope
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A7B0C4]">
          These terms describe the intended educational use and practical boundaries of the SECOND
          BELL learning platform.
        </p>
      </div>

      <div className="space-y-4">
        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-base font-bold text-[#F5F3EC]">
            <BookCheck className="h-4 w-4 text-[#48D6C5]" />
            <h2>1. Educational Purpose</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            SECOND BELL is an interactive technical skill-development platform created to help
            students explore computing concepts, complete hands-on coding exercises, track skill
            gaps, and draft portfolio projects.
          </p>
        </section>

        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-base font-bold text-[#F5F3EC]">
            <FileCode2 className="h-4 w-4 text-[#22D3EE]" />
            <h2>2. Learner Submissions &amp; Fair Practice</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            Students retain responsibility for their submitted project links, notes, and code drafts.
            Please submit honest work you authored or documented and avoid submitting harmful,
            abusive, or malicious content through project workspaces, mentor prompts, or reviewer
            forms.
          </p>
        </section>

        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-base font-bold text-[#F5F3EC]">
            <Scale className="h-4 w-4 text-[#E9B95F]" />
            <h2>3. No Accredited Degrees or Employment Guarantees</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            XP totals, player ranks, Skill Passports, and readiness indicators reflect verified
            in-platform study progress only. SECOND BELL does not award accredited university
            credits, official industry certifications, or guaranteed internship or job placement.
          </p>
        </section>

        <section className="sb-card p-6 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#E9B95F] mt-0.5" />
          <div className="text-xs leading-relaxed text-[#A7B0C4]">
            <strong className="text-[#F5F3EC]">Attribution:</strong> SECOND BELL was designed and
            developed by <strong className="text-[#F5F3EC]">M. Jayanieca</strong> as an independent
            educational technology project created during an internship task for InAmigos
            Foundation. InAmigos Foundation does not own, operate, or formally endorse this
            platform.
          </div>
        </section>
      </div>
    </div>
  );
}
