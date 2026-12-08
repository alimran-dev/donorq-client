import { Link } from 'react-router-dom';
import { Droplet } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Logo({ to = '/', className }: { to?: string; className?: string }) {
  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-2 rounded-sm leading-none', className)}
      aria-label="DonorQ home"
    >
      <Droplet className="size-6 text-primary" fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
      <span className="text-xl font-semibold tracking-tight text-ink">
        Donor<span className="font-display text-[1.15em] italic text-primary">Q</span>
      </span>
    </Link>
  );
}
