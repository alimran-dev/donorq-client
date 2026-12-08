import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Droplets, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from '@/components/domain/badges';
import { cn } from '@/lib/cn';
import { formatRelative, pluralize } from '@/lib/format';
import type { BloodRequest, OpenBloodRequest } from '@/types/api';

interface RequestCardProps {
  request: BloodRequest | OpenBloodRequest;
  to: string;
  isOwner?: boolean;
  action?: ReactNode;
  footerNote?: ReactNode;
}

export function RequestCard({ request, to, isOwner, action, footerNote }: RequestCardProps) {
  const emergency = request.urgency === 'emergency';
  const acceptedDonor = 'accepted_donor' in request ? request.accepted_donor : null;

  return (
    <Card
      className={cn(
        'flex h-full flex-col overflow-hidden border-l-[3px]',
        emergency ? 'border-l-primary' : 'border-l-line',
      )}
    >
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <BloodGroupBadge group={request.blood_group} />
          <UrgencyBadge urgency={request.urgency} />
          <StatusBadge status={request.status} />
          {isOwner ? (
            <span className="text-[12px] font-medium text-muted">Your request</span>
          ) : null}
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">
          <Link
            to={to}
            className="rounded-sm transition-colors hover:text-primary focus-visible:outline-2"
          >
            {request.title || 'Blood request'}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">
          For {request.patient_name} · {request.required_bags}{' '}
          {pluralize(request.required_bags, 'bag')}
        </p>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
            <div>
              <dt className="sr-only">Hospital</dt>
              <dd className="font-medium text-ink">{request.hospital_name}</dd>
              <dd className="text-muted">{request.hospital_location}</dd>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <dt className="sr-only">Required date</dt>
            <dd className="text-ink">{request.required_date}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <dt className="sr-only">Posted</dt>
            <dd className="text-muted">
              Posted {formatRelative(request.created_at)}
            </dd>
          </div>
        </dl>

        {acceptedDonor ? (
          <div className="mt-4 rounded-input bg-surface-2 px-3 py-2.5 text-sm">
            <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">
              Accepted by
            </p>
            <p className="mt-0.5 font-medium text-ink">
              {acceptedDonor.name} · {acceptedDonor.blood_group}
            </p>
            <a href={`tel:${acceptedDonor.phone}`} className="text-primary hover:underline">
              {acceptedDonor.phone}
            </a>
          </div>
        ) : null}

        {footerNote ? <div className="mt-3 text-[13px] text-muted">{footerNote}</div> : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
        <Link
          to={to}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View request
        </Link>
        {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
      </div>
    </Card>
  );
}
