import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Droplet,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDonorsSearch } from '@/hooks/useDonors';
import { useOpenRequests } from '@/hooks/useRequests';
import { RequestCard } from '@/components/domain/request-card';
import { CardListSkeleton } from '@/components/ui/skeleton';
import { buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { pluralize } from '@/lib/format';

const steps = [
  {
    icon: ClipboardList,
    title: 'Create a request',
    description:
      'Share the patient, blood group, hospital, and when it is needed. Emergency requests reach every matching donor.',
  },
  {
    icon: Search,
    title: 'Find matching donors',
    description:
      'Search by blood group, location, and availability, or let matching requests come to your donor dashboard.',
  },
  {
    icon: HeartPulse,
    title: 'Connect and donate',
    description:
      'Accepting a request shares your contact details with the requester. Mark the donation complete when it is done.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const requests = useOpenRequests({
    page_size: 3,
    sort_by: 'urgency',
    sort_order: 'asc',
  });
  const donors = useDonorsSearch({ available_only: true, page_size: 1 });

  const openCount = requests.data?.pagination.total_items;
  const donorCount = donors.data?.total_found;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 75% 10%, var(--color-primary-soft), transparent 55%)',
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid w-full max-w-[1120px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-pill border border-primary-border bg-primary-soft px-3 py-1 text-[12px] font-medium text-primary">
              <span className="size-1.5 rounded-pill bg-primary" aria-hidden="true" />
              Blood donation platform
            </p>
            <h1 className="mt-4 font-display text-[44px] leading-[1.03] tracking-tight text-ink sm:text-[56px]">
              Blood finds its way.
              <br />
              <span className="text-primary">People make it happen.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] text-muted">
              DonorQ connects people who need blood with verified donors nearby. Request blood in a
              minute, or turn your availability on and answer the call that matters.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/requests/new" className={buttonClassName({ size: 'lg' })}>
                Request blood
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/donors" className={buttonClassName({ variant: 'secondary', size: 'lg' })}>
                Find a donor
              </Link>
            </div>
            {user ? (
              <p className="mt-4 text-sm text-muted">
                Signed in as {user.name}.{' '}
                <Link to="/dashboard" className="font-medium text-primary hover:underline">
                  Go to your dashboard
                </Link>
              </p>
            ) : null}
          </div>

          <div className="rounded-sheet border border-line bg-surface p-6 shadow-pop sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-muted">
                  Right now
                </p>
                <p className="mt-1 font-display text-2xl leading-tight">The need is live</p>
              </div>
              <span className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary">
                <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-card bg-surface-2 p-4">
                <p className="text-[28px] font-semibold leading-none tabular-nums">
                  {openCount ?? '—'}
                </p>
                <p className="mt-1 text-[13px] text-muted">Open requests</p>
              </div>
              <div className="rounded-card bg-surface-2 p-4">
                <p className="text-[28px] font-semibold leading-none tabular-nums">
                  {donorCount ?? '—'}
                </p>
                <p className="mt-1 text-[13px] text-muted">Available donors</p>
              </div>
            </div>
            <div className="mt-5 space-y-2 text-sm text-muted">
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-success" aria-hidden="true" />
                Verified donor badges
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                Search by location and blood group
              </p>
              <p className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                Emergency requests surface first
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-[12px] font-semibold text-faint">0{index + 1}</span>
                </div>
                <h2 className="mt-4 text-lg font-semibold">{step.title}</h2>
                <p className="mt-1 text-sm text-muted">{step.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-primary">
                Open requests
              </p>
              <h2 className="mt-1 font-display text-[34px] leading-tight tracking-tight">
                Needing blood now
              </h2>
              <p className="mt-1 text-sm text-muted">
                {openCount === undefined
                  ? 'Loading live requests…'
                  : `${openCount} open ${pluralize(openCount, 'request')} across the network.`}
              </p>
            </div>
            <Link to="/requests" className="text-sm font-medium text-primary hover:underline">
              View all requests →
            </Link>
          </div>

          {requests.isPending ? (
            <CardListSkeleton count={3} />
          ) : requests.isError ? (
            <p className="rounded-card border border-line bg-surface px-4 py-8 text-center text-sm text-muted">
              Live requests are unavailable right now. Open the request feed to retry.
            </p>
          ) : requests.data && requests.data.requests.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {requests.data.requests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  to={`/requests/${request.id}`}
                  isOwner={Boolean(user && request.requester_id === user.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
              <Droplet className="mx-auto size-7 text-line-strong" aria-hidden="true" />
              <p className="mt-3 text-lg font-semibold">No open requests right now</p>
              <p className="mt-1 text-sm text-muted">
                That is good news. Create one if you need help, or check back soon.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-6 lg:py-20">
        <div className="rounded-sheet border border-line bg-surface-2 px-6 py-10 text-center sm:px-12">
          <h2 className="font-display text-[34px] leading-tight tracking-tight sm:text-[40px]">
            Your blood type could be someone’s answer.
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
            Become a donor in a minute. Add your blood group, keep availability on, and accept
            requests when you can.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={user ? '/donor' : '/register'} className={buttonClassName({ size: 'lg' })}>
              {user ? 'Open donor dashboard' : 'Become a donor'}
            </Link>
            <Link to="/donors" className={buttonClassName({ variant: 'secondary', size: 'lg' })}>
              Browse donors
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
