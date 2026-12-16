import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingSkeleton({
  lines = 3,
  className = '',
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div
      className={`sb-card animate-pulse space-y-3 p-5 ${className}`}
      aria-busy="true"
      aria-label="Loading content"
    >
      <div className="h-3 w-28 rounded-full bg-[#17223B]" />
      <div className="h-6 w-2/3 rounded-lg bg-[#17223B]" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="h-3.5 rounded-lg bg-[#17223B]"
          style={{ width: `${92 - idx * 14}%` }}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="sb-card flex flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#22D3EE]/25 bg-[#17223B] text-[#22D3EE]">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-[#F8FAFC]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#A8B3CF]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function resolveRouteLoadingContext(pathname: string, levelTitle?: string, worldName?: string): {
  tag: string;
  message: string;
} {
  if (pathname === '/worlds') {
    return { tag: 'Skill Atlas', message: 'Entering Skill Worlds...' };
  }
  if (pathname.startsWith('/worlds/')) {
    return {
      tag: 'World Expedition',
      message: worldName ? `Entering ${worldName}...` : 'Loading skill world terrain...',
    };
  }
  if (pathname.startsWith('/quest/')) {
    return {
      tag: 'Learning Quest',
      message: levelTitle ? `Loading ${levelTitle}...` : 'Preparing quest workspace...',
    };
  }
  if (pathname.startsWith('/arena')) {
    return {
      tag: 'Coding Arena',
      message: levelTitle ? `Preparing coding environment for ${levelTitle}...` : 'Preparing coding environment...',
    };
  }
  if (pathname.startsWith('/boss')) {
    return {
      tag: 'Boss Challenge',
      message: levelTitle ? `Preparing Boss Battle for ${levelTitle}...` : 'Opening Boss Challenge...',
    };
  }
  if (pathname.startsWith('/assessment') || pathname.startsWith('/gaps')) {
    return { tag: 'Diagnostic Engine', message: 'Preparing skill evaluation...' };
  }
  if (pathname.startsWith('/roadmap')) {
    return { tag: 'Career Roadmap', message: 'Building your learning roadmap...' };
  }
  if (pathname.startsWith('/mentor')) {
    return { tag: 'NOVA AI Mentor', message: 'Opening NOVA study companion...' };
  }
  if (pathname.startsWith('/projects')) {
    return { tag: 'Project Arena', message: 'Loading capstone workbench...' };
  }
  if (pathname.startsWith('/character')) {
    return { tag: 'Character Studio', message: 'Opening Character Studio...' };
  }
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/passport') || pathname.startsWith('/achievements')) {
    return { tag: 'Explorer Record', message: 'Restoring your progress...' };
  }
  return { tag: 'SECOND BELL', message: 'Preparing your journey...' };
}

export function RouteLoadingFallback({
  pathname,
  levelTitle,
  worldName,
}: {
  pathname: string;
  levelTitle?: string;
  worldName?: string;
}) {
  const ctx = resolveRouteLoadingContext(pathname, levelTitle, worldName);

  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6"
      role="status"
      aria-live="polite"
      aria-label={ctx.message}
    >
      <div className="sb-card relative overflow-hidden border-[#22D3EE]/25 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#64F4C3]" aria-hidden="true" />
              <span>{ctx.tag}</span>
            </div>
            <p className="m-0 font-[family-name:var(--font-display)] text-lg font-bold text-[#F8FAFC] sm:text-xl">
              {ctx.message}
            </p>
          </div>
          <div className="h-9 w-28 animate-pulse rounded-xl bg-[#17223B]" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <LoadingSkeleton lines={3} />
        <LoadingSkeleton lines={3} />
      </div>
    </div>
  );
}

export function InlinePaneFallback({
  label = 'Loading interactive module...',
  minHeight = '220px',
}: {
  label?: string;
  minHeight?: string;
}) {
  return (
    <div
      className="sb-surface flex flex-col items-center justify-center gap-3 border border-[#A8B3CF]/15 p-6 text-center"
      style={{ minHeight }}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-5 w-5 animate-spin text-[#22D3EE]" aria-hidden="true" />
      <span className="font-mono text-xs text-[#A8B3CF]">{label}</span>
    </div>
  );
}

