import { Link } from 'react-router-dom';
import { Droplets, Mail, MapPin, Phone } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { BloodGroupBadge, VerifiedBadge } from '@/components/domain/badges';
import { formatLastDonation, initials, pluralize } from '@/lib/format';
import type { DonorPublic } from '@/types/api';

export function DonorCard({ donor }: { donor: DonorPublic }) {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary"
          aria-hidden="true"
        >
          {initials(donor.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-ink">
            <Link to={`/donors/${donor.id}`} className="hover:text-primary">
              {donor.name}
            </Link>
          </h3>
          <p className="text-[13px] text-muted">
            {donor.age ? `${donor.age} yrs` : 'Age not set'}
            {donor.gender ? ` · ${donor.gender}` : ''}
          </p>
        </div>
        <BloodGroupBadge group={donor.blood_group} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={
            donor.availability
              ? 'text-[12px] font-medium text-success'
              : 'text-[12px] font-medium text-muted'
          }
        >
          {donor.availability ? 'Available' : 'Unavailable'}
        </span>
        <VerifiedBadge verified={donor.verified} />
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <dt className="sr-only">Location</dt>
          <dd className="truncate text-ink">{donor.location}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Droplets className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <dt className="sr-only">Donation history</dt>
          <dd className="text-muted">
            {donor.total_donations} {pluralize(donor.total_donations, 'donation')} ·{' '}
            {formatLastDonation(donor.last_donation_date)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
        <a
          href={`tel:${donor.phone}`}
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <Phone className="size-3.5" aria-hidden="true" />
          {donor.phone}
        </a>
        <a
          href={`mailto:${donor.email}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:underline"
        >
          <Mail className="size-3.5" aria-hidden="true" />
          Email
        </a>
      </div>
    </Card>
  );
}
