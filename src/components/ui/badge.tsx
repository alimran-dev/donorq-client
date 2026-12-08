import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'teal'
  | 'indigo';

const variants: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-2 text-[#57534E] border-transparent',
  primary: 'bg-primary-soft text-primary border-primary-border',
  success: 'bg-success-soft text-success border-transparent',
  warning: 'bg-warning-soft text-warning border-transparent',
  danger: 'bg-danger-soft text-danger border-transparent',
  teal: 'bg-teal-soft text-teal border-transparent',
  indigo: 'bg-indigo-soft text-indigo border-transparent',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

export function Badge({ variant = 'neutral', dot, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-pill border px-2.5 text-[12px] font-medium leading-none',
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot ? <span className="size-1.5 rounded-pill bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
