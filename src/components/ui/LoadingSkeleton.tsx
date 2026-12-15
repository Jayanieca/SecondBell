import type { ReactNode } from 'react';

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
