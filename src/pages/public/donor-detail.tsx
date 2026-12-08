import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Droplets, Mail, MapPin, Phone } from 'lucide-react';
import { useDonor } from '@/hooks/useDonors';
import { BloodGroupBadge, VerifiedBadge } from '@/components/domain/badges';
import { DonationHistory } from '@/components/domain/donation-history';
import { QueryError } from '@/components/domain/query-error';
import { PageLoading } from '@/components/ui/skeleton';
import { buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { formatLastDonation, initials } from '@/lib/format';

export default function DonorDetailPage() {
  const { donorId } = useParams();
  const id = Number(donorId);
  const query = useDonor(Number.isFinite(id) && id > 0 ? id : undefined);

  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-12">
        <QueryError error={new Error('Invalid donor id.')} title="Donor not found" />
      </div>
    );
  }

  if (query.isPending) {
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6">
        <PageLoading label="Loading donor" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6">
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Donor not found" />
        <div className="mt-6">
          <Link to="/donors" className={buttonClassName({ variant: 'secondary' })}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to donors
          </Link>
        </div>
      </div>
    );
  }

  const donor = query.data;
  if (!donor) return null;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <Link to="/donors" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to donors
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-6">
          <div className="flex flex-wrap items-start gap-4">
            <span className="grid size-16 place-items-center rounded-full bg-primary-soft text-xl font-semibold text-primary">
              {initials(donor.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">{donor.name}</h1>
                <BloodGroupBadge group={donor.blood_group} />
                <VerifiedBadge verified={Boolean(donor.verified)} />
              </div>
              <p className="mt-1 text-sm text-muted">
                {donor.age ? `${donor.age} years` : 'Age not set'}
                {donor.gender ? ` · ${donor.gender}` : ''}
                {donor.availability ? ' · Available to donate' : ' · Not available right now'}
              </p>
              {donor.location ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-4" aria-hidden="true" />
                  {donor.location}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-card bg-surface-2 p-4">
              <p className="text-[12px] uppercase tracking-[0.08em] text-muted">Donations</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{donor.total_donations}</p>
            </div>
            <div className="rounded-card bg-surface-2 p-4">
              <p className="text-[12px] uppercase tracking-[0.08em] text-muted">Bags given</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{donor.total_bags_donated}</p>
            </div>
            <div className="rounded-card bg-surface-2 p-4">
              <p className="text-[12px] uppercase tracking-[0.08em] text-muted">Last donation</p>
              <p className="mt-1 text-sm font-medium">{formatLastDonation(donor.last_donation_date)}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
            {donor.phone ? (
              <a href={`tel:${donor.phone}`} className={buttonClassName({ size: 'sm' })}>
                <Phone className="size-4" aria-hidden="true" />
                Call donor
              </a>
            ) : null}
            {donor.email ? (
              <a
                href={`mailto:${donor.email}`}
                className={buttonClassName({ variant: 'secondary', size: 'sm' })}
              >
                <Mail className="size-4" aria-hidden="true" />
                Email donor
              </a>
            ) : null}
            <Link to="/requests" className={buttonClassName({ variant: 'ghost', size: 'sm' })}>
              View open requests
            </Link>
          </div>
          <p className="mt-3 text-[12px] text-muted">
            Contact details come from the public donor directory. Use them only for donation
            coordination.
          </p>
        </Card>

        <div className="space-y-4">
          <StatCard
            label="Availability"
            value={donor.availability ? 'Available' : 'Unavailable'}
            hint="Donors can pause availability at any time."
            icon={Droplets}
            tone={donor.availability ? 'primary' : 'neutral'}
          />
          <Card className="p-5">
            <h2 className="text-lg font-semibold">Donation history</h2>
            <p className="mt-1 text-sm text-muted">Newest first.</p>
            <div className="mt-4">
              <DonationHistory items={donor.donation_history} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
