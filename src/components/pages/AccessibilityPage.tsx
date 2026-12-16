import { Link } from 'react-router-dom';
import { Accessibility, Eye, Keyboard, MonitorSmartphone, Sparkles } from 'lucide-react';

export function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="sb-card border-[#22D3EE]/25 p-6 sm:p-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
          Accessibility Statement
        </span>
        <h1 className="mt-2 font-[family-name:var(--font-brand)] text-2xl font-bold text-[#F5F3EC] sm:text-4xl">
          Designed for Clear &amp; Flexible Learning
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A7B0C4]">
          SECOND BELL aims to provide an immersive learning atmosphere while keeping navigation,
          study notes, and coding workspaces comfortable across devices and preferences.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <Sparkles className="h-4 w-4 text-[#E9B95F]" />
            <span>Motion &amp; Visual Comfort Controls</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            SECOND BELL honours the system <code className="text-[#48D6C5]">prefers-reduced-motion</code>{' '}
            setting and provides in-app toggles in{' '}
            <Link to="/settings" className="font-semibold text-[#48D6C5] hover:underline">
              Profile &amp; Settings
            </Link>{' '}
            for <strong>Reduced Motion</strong>, <strong>Instant Map Travel</strong>, and{' '}
            <strong>Lightweight Map Mode</strong>.
          </p>
        </section>

        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <Keyboard className="h-4 w-4 text-[#48D6C5]" />
            <span>Keyboard Navigation &amp; Focus Rings</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            Interactive controls, drawers, quests, and navigation links support keyboard focus
            traversal with high-visibility cyan/teal focus indicators, alongside quick{' '}
            <kbd className="rounded bg-[#152038] px-1.5 py-0.5 font-mono text-xs text-[#22D3EE]">
              ⌘/Ctrl + K
            </kbd>{' '}
            platform search inside the workspace.
          </p>
        </section>

        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <Eye className="h-4 w-4 text-[#22D3EE]" />
            <span>Typography &amp; Contrast</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            Display accents are paired with clean sans-serif body typography, adjustable study note
            font sizes inside Learning Quests, monospace code blocks, and high-contrast light ivory
            copy over midnight navy surfaces.
          </p>
        </section>

        <section className="sb-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F3EC]">
            <MonitorSmartphone className="h-4 w-4 text-[#8B5CF6]" />
            <span>Responsive &amp; Print-Friendly Views</span>
          </div>
          <p className="text-sm leading-relaxed text-[#A7B0C4]">
            Pages adapt across mobile phones (320px+), tablets, laptops, and wide desktop screens,
            with a clean high-contrast print stylesheet on the Skill Passport for saving records.
          </p>
        </section>
      </div>

      <section className="sb-card p-6 flex items-start gap-3">
        <Accessibility className="h-5 w-5 shrink-0 text-[#22D3EE] mt-0.5" />
        <p className="m-0 text-xs leading-relaxed text-[#A7B0C4]">
          For an uncluttered reading workspace during lessons or coding exercises, switch to{' '}
          <strong>Focus Mode</strong> from the top navigation bar at any time inside a quest or
          coding arena.
        </p>
      </section>
    </div>
  );
}
