import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Droplets,
  HeartPulse,
  MapPin,
  Phone,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import {
  useAcceptRequest,
  useMatchingRequests,
  useRejectRequest,
} from '@/hooks/useRequests';
import { ApiError } from '@/lib/errors';
import { PageHeader } from '@/components/layout/page-header';
import { BloodGroupBadge, UrgencyBadge } from '@/components/domain/badges';
import { QueryError } from '@/components/domain/query-error';
import { CardListSkeleton } from '@/components/ui/skeleton';
import { Button, buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/modal';
import { Switch } from '@/components/ui/checkbox';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRelative, pluralize } from '@/lib/format';
import type { MatchingRequest } from '@/types/api';

type ConfirmAction = { kind: 'accept' | 'reject'; request: MatchingRequest } | null;

export default function DonorMatchingPage() {
  const { user } = useAuth();
  const [nearMe, setNearMe] = useState(false);
  const query = useMatchingRequests(nearMe);
  const accept = useAcceptRequest();
  const reject = useRejectRequest();
  const [confirm, setConfirm] = useState<ConfirmAction>(null);

  const requests = useMemo(() => {
    const items = query.data ? [...query.data] : [];
    return items.sort((a, b) => {
      if (a.urgency !== b.urgency) return a.urgency === 'emergency' ? -1 : 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [query.data]);

  const notADonor = query.isError && query.error instanceof ApiError && query.error.status === 404;

  function runConfirm() {
    if (!confirm) return;
    if (confirm.kind === 'accept') {
      accept.mutate(confirm.request.id, {
        onSuccess: (response) => {
          toast.success(response.message);
          setConfirm(null);
        },
        onError: (error) => toast.error(error.message),
      });
    } else {
      reject.mutate(confirm.request.id, {
        onSuccess: (response) => {
          toast.success(response.message);
          setConfirm(null);
        },
        onError: (error) => toast.error(error.message),
      });
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Donor"
        title="Matching requests"
        description="Open requests that match your blood group. Emergencies are shown first — accept only if you can donate."
        actions={
          <div className="flex h-11 items-center gap-3 rounded-input border border-line bg-surface px-3">
            <span className="text-sm text-ink">Near my location</span>
            <Switch checked={nearMe} onCheckedChange={setNearMe} label="Filter by my location" />
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {query.isPending
            ? 'Loading matches…'
            : `${requests.length} matching ${pluralize(requests.length, 'request')}${nearMe ? ' near you' : ''}`}
        </p>
        {user?.blood_group ? <BloodGroupBadge group={user.blood_group} /> : null}
      </div>

      {notADonor ? (
        <Card className="p-6 text-center sm:p-10">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
            <HeartPulse className="size-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-2xl font-semibold">You need a donor profile first</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Add your blood group to start receiving matching requests.
          </p>
          <Link to="/donor" className={buttonClassName({ className: 'mt-5' })}>
            Become a donor
          </Link>
        </Card>
      ) : query.isPending ? (
        <CardListSkeleton count={3} />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load matching requests" />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Droplets}
          title="No matches right now"
          description={
            nearMe
              ? 'No open requests match your blood group near your location. Try turning off the location filter.'
              : 'There are no open requests for your blood group at the moment. Check back soon.'
          }
          action={
            nearMe ? (
              <Button variant="secondary" onClick={() => setNearMe(false)}>
                Show all locations
              </Button>
            ) : (
              <Link to="/donor" className={buttonClassName({ variant: 'secondary' })}>
                Back to donor dashboard
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((request) => (
            <Card
              key={request.id}
              className={
                request.urgency === 'emergency'
                  ? 'flex flex-col border-l-[3px] border-l-primary'
                  : 'flex flex-col'
              }
            >
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <BloodGroupBadge group={request.blood_group} />
                  <UrgencyBadge urgency={request.urgency} />
                  <span className="text-[12px] text-muted">
                    {request.required_bags} {pluralize(request.required_bags, 'bag')}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold">For {request.patient_name}</h2>
                <p className="mt-1 flex items-start gap-2 text-sm text-muted">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-ink">{request.hospital_name}</span>
                    {request.hospital_location}
                  </span>
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  Needed: <span className="text-ink">{request.required_date}</span>
                </p>
                {request.additional_info ? (
                  <p className="mt-3 whitespace-pre-line rounded-input bg-surface-2 px-3 py-2.5 text-sm text-ink">
                    {request.additional_info}
                  </p>
                ) : null}
                <p className="mt-3 text-[12px] text-muted">Posted {formatRelative(request.created_at)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
                <a
                  href={`tel:${request.contact_number}`}
                  className={buttonClassName({ variant: 'ghost', size: 'sm' })}
                >
                  <Phone className="size-3.5" aria-hidden="true" />
                  Call requester
                </a>
                <div className="ml-auto flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setConfirm({ kind: 'reject', request })}>
                    Decline
                  </Button>
                  <Button size="sm" onClick={() => setConfirm({ kind: 'accept', request })}>
                    Accept request
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {confirm ? (
        <ConfirmDialog
          open
          onClose={() => setConfirm(null)}
          onConfirm={runConfirm}
          title={confirm.kind === 'accept' ? 'Accept this request?' : 'Decline this request?'}
          description={
            confirm.kind === 'accept'
              ? `The requester will see your name and phone number so they can coordinate the donation for ${confirm.request.patient_name}.`
              : 'The request stays open for other donors. You can accept it later if it is still open.'
          }
          confirmLabel={confirm.kind === 'accept' ? 'Accept request' : 'Decline'}
          loading={accept.isPending || reject.isPending}
          tone={confirm.kind === 'accept' ? 'primary' : 'danger'}
        />
      ) : null}
    </div>
  );
}
