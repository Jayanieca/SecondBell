import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'violet' | 'gold' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#64F4C3] text-[#060A14] border-[#64F4C3] font-semibold shadow-[0_8px_24px_-10px_rgba(100,244,195,0.55)] hover:bg-[#8CF8D3] hover:border-[#8CF8D3] hover:shadow-[0_12px_28px_-8px_rgba(100,244,195,0.65)]',
  secondary:
    'bg-[#131D33]/90 text-[#F8FAFC] border-[#A8B3CF]/22 hover:border-[#22D3EE]/70 hover:bg-[#192642] hover:text-[#FFFFFF]',
  violet:
    'bg-[#8B5CF6] text-[#F8FAFC] border-[#8B5CF6] font-semibold shadow-[0_8px_24px_-10px_rgba(139,92,246,0.55)] hover:bg-[#9D75FA] hover:border-[#9D75FA]',
  gold:
    'bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/45 font-semibold hover:bg-[#FBBF24]/25 hover:border-[#FBBF24]',
  ghost:
    'bg-transparent text-[#A8B3CF] border-transparent hover:text-[#64F4C3] hover:bg-[#152038]/70',
  danger:
    'bg-red-500/14 text-red-300 border-red-400/35 hover:bg-red-500/24 hover:border-red-400',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] sm:min-h-[34px] px-3 py-1.5 text-xs rounded-[10px]',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2.5 text-sm rounded-[12px]',
  lg: 'min-h-[48px] px-5 py-3 text-sm sm:text-base rounded-[13px]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex max-w-full shrink-0 items-center justify-center gap-2 border font-medium text-center select-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060A14] disabled:opacity-50 disabled:pointer-events-none disabled:hover:translate-y-0 disabled:active:scale-100 sm:whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
