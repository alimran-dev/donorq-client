import { Link } from 'react-router-dom';
import { BadgeCheck, Droplets, Mail, MapPin, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { BloodGroupBadge } from '@/components/domain/badges';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { buttonClassName } from '@/components/ui/button';
import { initials } from '@/lib/format';
import { ROLE_LABELS } from '@/config/constants';

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-[860px]">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Account details come from the backend. Name, phone, and location can be edited through a donor profile."
        actions={
          user.can_donate ? (
            <Link to="/donor/profile" className={buttonClassName({ variant: 'secondary' })}>
              Edit donor profile
            </Link>
          ) : (
            <Link to="/donor" className={buttonClassName()}>
              Become a donor
            </Link>
          )
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-4 border-b border-line p-6">
          <span className="grid size-16 place-items-center rounded-full bg-primary-soft text-xl font-semibold text-primary">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-sm text-muted">@{user.username}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-2 px-3 py-1 text-[12px] font-medium text-muted">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {ROLE_LABELS[user.role]}
            </span>
            <span
              className={
                user.is_active
                  ? 'rounded-pill bg-success-soft px-3 py-1 text-[12px] font-medium text-success'
                  : 'rounded-pill bg-danger-soft px-3 py-1 text-[12px] font-medium text-danger'
              }
            >
              {user.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <dl className="grid gap-5 p-6 sm:grid-cols-2">
          <div>
            <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Email</dt>
            <dd className="mt-1 flex items-center gap-2 text-ink">
              <Mail className="size-4 text-muted" aria-hidden="true" />
              <a href={`mailto:${user.email}`} className="hover:underline">
                {user.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Phone</dt>
            <dd className="mt-1 flex items-center gap-2 text-ink">
              <Phone className="size-4 text-muted" aria-hidden="true" />
              <a href={`tel:${user.phone}`} className="hover:underline">
                {user.phone}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Location</dt>
            <dd className="mt-1 flex items-center gap-2 text-ink">
              <MapPin className="size-4 text-muted" aria-hidden="true" />
              {user.location}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Blood group</dt>
            <dd className="mt-1 flex items-center gap-2 text-ink">
              {user.blood_group ? (
                <BloodGroupBadge group={user.blood_group} />
              ) : (
                <span className="text-muted">No donor profile</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="border-t border-line p-6">
          {user.can_donate ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 text-sm text-success">
                <BadgeCheck className="size-4" aria-hidden="true" />
                Donor profile active
              </span>
              <span className="text-sm text-muted">
                Availability: {user.availability ? 'On' : 'Paused'}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-xl text-sm text-muted">
                There is no account-only update endpoint in this API. Add a donor profile to make
                your name, phone, and location editable.
              </p>
              <Link to="/donor" className={buttonClassName()}>
                <Droplets className="size-4" aria-hidden="true" />
                Become a donor
              </Link>
            </div>
          )}
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-semibold">Your activity</h2>
          <p className="mt-1 text-sm text-muted">Requests and notifications tied to your account.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/my-requests" className={buttonClassName({ variant: 'secondary', size: 'sm' })}>
              My requests
            </Link>
            <Link to="/notifications" className={buttonClassName({ variant: 'ghost', size: 'sm' })}>
              Notifications
            </Link>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-lg font-semibold">Donor tools</h2>
          <p className="mt-1 text-sm text-muted">
            Availability, matching requests, and donation history.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/donor" className={buttonClassName({ variant: 'secondary', size: 'sm' })}>
              <UserRound className="size-4" aria-hidden="true" />
              Donor dashboard
            </Link>
            <Link to="/donor/matching" className={buttonClassName({ variant: 'ghost', size: 'sm' })}>
              Matching requests
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
