import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  ClipboardList,
  Droplets,
  HeartPulse,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDonorMe } from '@/hooks/useDonors';
import { useUnreadCount } from '@/hooks/useNotifications';
import { useMatchingRequests, useMyRequests, useOpenRequests } from '@/hooks/useRequests';
import { PageHeader } from '@/components/layout/page-header';
import { RequestCard } from '@/components/domain/request-card';
import { BloodGroupBadge, VerifiedBadge } from '@/components/domain/badges';
import { CardListSkeleton, Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { buttonClassName } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { formatLastDonation, pluralize } from '@/lib/format';

export default function DashboardPage() {
  const { user } = useAuth();
  const myRequests = useMyRequests({ page_size: 3, sort_by: 'newest' });
  const openFeed = useOpenRequests({ page_size: 1 });
  const donor = useDonorMe(Boolean(user?.can_donate));
  const matching = useMatchingRequests(false, Boolean(user?.can_donate));
  const unread = useUnreadCount();

  const firstName = user?.name.split(' ')[0] ?? 'there';
  const openCount = openFeed.data?.pagination.total_items;

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${firstName}`}
        description="Your requests, donor status, and what needs attention right now."
        actions={
          <>
            <Link to="/requests/new" className={buttonClassName()}>
              <Plus className="size-4" aria-hidden="true" />
              Request blood
            </Link>
            <Link to="/donors" className={buttonClassName({ variant: 'secondary' })}>
              <Search className="size-4" aria-hidden="true" />
              Find donors
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My requests"
          value={myRequests.data?.pagination.total_items ?? '—'}
          hint="Requests you created"
          icon={ClipboardList}
        />
        <StatCard
          label="Open requests"
          value={openCount ?? '—'}
          hint="Across the network"
          icon={Droplets}
          tone="teal"
        />
        <StatCard
          label="Unread alerts"
          value={unread}
          hint={unread ? 'Open your notifications' : 'You are all caught up'}
          icon={Bell}
          tone="amber"
        />
        <StatCard
          label={user?.can_donate ? 'Donations' : 'Donor profile'}
          value={user?.can_donate ? (donor.data?.total_donations ?? '—') : 'Not yet'}
          hint={
            user?.can_donate
              ? formatLastDonation(donor.data?.last_donation_date)
              : 'Add a blood group to start'
          }
          icon={HeartPulse}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Recent requests</h2>
              <p className="text-sm text-muted">The latest requests you created.</p>
            </div>
            <Link to="/my-requests" className="text-sm font-medium text-primary hover:underline">
              View all →
            </Link>
          </div>

          {myRequests.isPending ? (
            <CardListSkeleton count={2} />
          ) : myRequests.isError ? (
            <p className="rounded-card border border-line bg-surface px-4 py-8 text-center text-sm text-muted">
              Could not load your requests. Open “My requests” to retry.
            </p>
          ) : myRequests.data && myRequests.data.requests.length > 0 ? (
            <div className="grid gap-4">
              {myRequests.data.requests.map((request) => (
                <RequestCard key={request.id} request={request} to={`/requests/${request.id}`} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No requests yet"
              description="If you need blood, create a request and matching donors are notified."
              action={
                <Link to="/requests/new" className={buttonClassName()}>
                  Request blood
                </Link>
              }
            />
          )}
        </section>

        <aside className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Donor status</h2>
              {user?.can_donate ? <VerifiedBadge verified={Boolean(donor.data?.verified)} /> : null}
            </div>

            {!user?.can_donate ? (
              <>
                <p className="mt-2 text-sm text-muted">
                  You can request blood today. Add a blood group to also donate and receive
                  matching requests.
                </p>
                <Link to="/donor" className={buttonClassName({ variant: 'secondary', className: 'mt-4 w-full' })}>
                  Become a donor
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            ) : donor.isPending ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {user.blood_group ? <BloodGroupBadge group={user.blood_group} /> : null}
                  <span
                    className={
                      donor.data?.availability
                        ? 'text-[12px] font-medium text-success'
                        : 'text-[12px] font-medium text-muted'
                    }
                  >
                    {donor.data?.availability ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Donations</dt>
                    <dd className="font-medium tabular-nums">{donor.data?.total_donations ?? 0}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Bags given</dt>
                    <dd className="font-medium tabular-nums">{donor.data?.total_bags_donated ?? 0}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Last donation</dt>
                    <dd className="text-right font-medium">
                      {formatLastDonation(donor.data?.last_donation_date)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex flex-col gap-2">
                  <Link to="/donor/matching" className={buttonClassName({ variant: 'secondary' })}>
                    Matching requests
                    {matching.data ? (
                      <span className="rounded-pill bg-primary-soft px-2 py-0.5 text-[12px] font-semibold text-primary">
                        {matching.data.length}
                      </span>
                    ) : null}
                  </Link>
                  <Link to="/donor" className={buttonClassName({ variant: 'ghost' })}>
                    Donor dashboard
                  </Link>
                </div>
              </>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-semibold">Need help urgently?</h2>
            <p className="mt-1 text-sm text-muted">
              Emergency requests notify every available donor with the matching blood group.
            </p>
            <Link to="/requests" className={buttonClassName({ variant: 'secondary', className: 'mt-4 w-full' })}>
              Browse open requests
            </Link>
          </Card>

          {user?.role === 'admin' ? (
            <Card className="border-primary-border bg-primary-soft/40 p-5">
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="size-5" aria-hidden="true" />
                <h2 className="text-lg font-semibold">Admin</h2>
              </div>
              <p className="mt-1 text-sm text-ink/70">
                Platform statistics, user management, and donor verification.
              </p>
              <Link to="/admin" className={buttonClassName({ className: 'mt-4 w-full' })}>
                Open admin overview
              </Link>
            </Card>
          ) : null}
        </aside>
      </div>

      {myRequests.data ? (
        <p className="mt-6 text-[13px] text-muted">
          You have {myRequests.data.pagination.total_items}{' '}
          {pluralize(myRequests.data.pagination.total_items, 'request')} in total.
        </p>
      ) : null}
    </div>
  );
}
