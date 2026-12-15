interface ProgressIndicatorProps {
  value: number;
  max: number;
  label?: string;
  showValue?: boolean;
  tone?: 'mint' | 'cyan' | 'violet' | 'gold';
}

const BAR_TONES = {
  mint: 'from-[#64F4C3] to-[#22D3EE]',
  cyan: 'from-[#22D3EE] to-[#8B5CF6]',
  violet: 'from-[#8B5CF6] to-[#22D3EE]',
  gold: 'from-[#FBBF24] to-[#64F4C3]',
};

export function ProgressIndicator({
  value,
  max,
  label,
  showValue = true,
  tone = 'mint',
}: ProgressIndicatorProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-medium text-[#A8B3CF]">{label}</span>}
          {showValue && (
            <span className="font-mono font-semibold text-[#F8FAFC]">
              {value} / {max} ({pct}%)
            </span>
          )}
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[#17223B]"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label ?? 'Progress'}
      >
        <div
          className={`h-full rounded-full bg-gradient-to-r ${BAR_TONES[tone]} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
