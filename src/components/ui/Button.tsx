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
    'bg-[#64F4C3] text-[#080D1A] border-[#64F4C3] font-semibold hover:bg-[#93F9D6] hover:border-[#93F9D6]',
  secondary:
    'bg-[#17223B] text-[#F8FAFC] border-[#A8B3CF]/25 hover:border-[#22D3EE] hover:bg-[#1E2C4D]',
  violet:
    'bg-[#8B5CF6] text-[#F8FAFC] border-[#8B5CF6] font-semibold hover:bg-[#9D75FA] hover:border-[#9D75FA]',
  gold:
    'bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/40 font-semibold hover:bg-[#FBBF24]/25 hover:border-[#FBBF24]',
  ghost:
    'bg-transparent text-[#A8B3CF] border-transparent hover:text-[#64F4C3] hover:bg-[#17223B]/60',
  danger:
    'bg-red-500/15 text-red-300 border-red-400/35 hover:bg-red-500/25 hover:border-red-400',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-[10px]',
  md: 'px-4 py-2.5 text-sm rounded-[12px]',
  lg: 'px-5 py-3 text-sm sm:text-base rounded-[14px]',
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
      className={`inline-flex items-center justify-center gap-2 border font-medium select-none transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D1A] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
