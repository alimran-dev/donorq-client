import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui/card';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  tone?: 'primary' | 'teal' | 'amber' | 'neutral';
  className?: string;
}

const tones = {
  primary: 'bg-primary-soft text-primary',
  teal: 'bg-teal-soft text-teal',
  amber: 'bg-warning-soft text-warning',
  neutral: 'bg-surface-2 text-muted',
};

export function StatCard({ label, value, hint, icon: Icon, tone = 'primary', className }: StatCardProps) {
  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-h-8 text-[12px] font-medium uppercase leading-4 tracking-[0.08em] text-muted">
          {label}
        </p>
        {Icon ? (
          <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', tones[tone])}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-[36px] font-semibold leading-none tracking-tight tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-2 text-[13px] text-muted">{hint}</p> : null}
    </Card>
  );
}
