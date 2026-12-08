import { BadgeCheck } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { BLOOD_GROUP_LABELS, STATUS_LABELS, URGENCY_LABELS } from '@/config/constants';
import { cn } from '@/lib/cn';
import type { BloodGroup, RequestStatus, Urgency } from '@/types/api';

const statusVariants: Record<RequestStatus, BadgeVariant> = {
  pending: 'warning',
  donor_found: 'teal',
  donor_accepted: 'indigo',
  donation_completed: 'success',
  request_closed: 'neutral',
  cancelled: 'danger',
};

export function BloodGroupBadge({
  group,
  className,
}: {
  group: BloodGroup;
  className?: string;
}) {
  return (
    <span
      aria-label={`Blood group ${BLOOD_GROUP_LABELS[group]}`}
      className={cn(
        'inline-flex h-6 min-w-9 items-center justify-center rounded-pill border border-blood-border bg-blood-soft px-2 text-[12px] font-semibold text-primary',
        className,
      )}
    >
      {group}
    </span>
  );
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const active =
    status === 'pending' || status === 'donor_accepted' || status === 'donation_completed';
  return (
    <Badge variant={statusVariants[status]} dot={active}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  if (urgency === 'emergency') {
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-pill border border-primary-border bg-primary-soft px-2.5 text-[12px] font-medium leading-none text-primary">
        <span className="size-1.5 animate-soft-pulse rounded-pill bg-primary" aria-hidden="true" />
        {URGENCY_LABELS.emergency}
      </span>
    );
  }
  return <Badge variant="neutral">{URGENCY_LABELS.normal}</Badge>;
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  if (!verified) return null;
  return (
    <Badge variant="success">
      <BadgeCheck className="size-3.5" aria-hidden="true" />
      Verified
    </Badge>
  );
}
