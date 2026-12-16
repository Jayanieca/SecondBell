import { Link } from 'react-router-dom';
import { Bot, Cloud, Database, HardDrive, Shield } from 'lucide-react';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="sb-card border-[#48D6C5]/25 p-6 sm:p-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#48D6C5]">
          Privacy &amp; Data Handling
        </span>
        <h1 className="mt-2 font-[family-name:var(--font-brand)] text-2xl font-bold text-[#F5F3EC] sm:text-4xl">
          How SECOND BELL Handles Your Learning Data
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A7B0C4]">
          SECOND BELL is built so students understand exactly where their learning state lives—whether
          exploring locally as a guest or synchronising across devices with an account.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="sb-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <HardDrive className="h-4 w-4 text-[#48D6C5]" />
            <span>Guest Mode &amp; Browser Storage</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            When exploring without signing in, SECOND BELL saves your character appearance, quest
            progress, quiz attempts, coding drafts, notes, bookmarks, and NOVA chat history locally
            in your browser&apos;s <code className="text-[#48D6C5]">localStorage</code> (or in
            session memory if browser storage is restricted). Guest data remains on your device.
          </p>
        </section>

        <section className="sb-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <Cloud className="h-4 w-4 text-[#22D3EE]" />
            <span>Signed-In Accounts &amp; Cloud Firestore</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            If you choose to create an account or sign in via Firebase Authentication, your
            profile, progression milestones, skill diagnostics, project workspaces, bookmarks, and
            NOVA conversation threads synchronise with your user-scoped Cloud Firestore records so
            progress stays available across devices.
          </p>
        </section>

        <section className="sb-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <Bot className="h-4 w-4 text-[#E9B95F]" />
            <span>NOVA AI Mentor &amp; Roadmap Coach</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            When you ask NOVA or the Career Roadmap Coach for study guidance, your prompt and
            relevant lesson/progress context are sent securely to our server-side API route to
            generate educational assistance. Avoid pasting sensitive personal secrets, passwords, or
            private credentials into mentor chats or code editors.
          </p>
        </section>

        <section className="sb-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <Database className="h-4 w-4 text-[#8B5CF6]" />
            <span>Your Data Controls</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            You can export a complete JSON snapshot of your learning profile or reset local browser
            progress at any time from{' '}
            <Link to="/settings" className="font-semibold text-[#48D6C5] hover:underline">
              Profile &amp; Settings
            </Link>
            . Individual NOVA conversations can also be renamed or deleted directly inside the{' '}
            <Link to="/mentor" className="font-semibold text-[#22D3EE] hover:underline">
              NOVA AI Mentor
            </Link>{' '}
            workspace.
          </p>
        </section>
      </div>

      <section className="sb-card p-6 flex items-start gap-3">
        <Shield className="h-5 w-5 shrink-0 text-[#48D6C5] mt-0.5" />
        <p className="m-0 text-xs leading-relaxed text-[#A7B0C4]">
          SECOND BELL uses browser storage strictly for educational progress persistence,
          authentication state, and interface preferences (such as sound, layout mode, and reduced
          motion). It does not run third-party advertising trackers.
        </p>
      </section>
    </div>
  );
}
