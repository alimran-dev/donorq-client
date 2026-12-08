import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Droplets,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import {
  useAcceptRequest,
  useBloodRequest,
  useCancelRequest,
  useCompleteRequest,
  useMyRequests,
  useRejectRequest,
} from '@/hooks/useRequests';
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from '@/components/domain/badges';
import { QueryError } from '@/components/domain/query-error';
import { PageLoading } from '@/components/ui/skeleton';
import { Button, buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/modal';
import { formatDateTime, pluralize } from '@/lib/format';

type ConfirmKind = 'accept' | 'reject' | 'complete' | 'cancel';

export default function RequestDetailPage() {
  const { requestId } = useParams();
  const id = Number(requestId);
  const { status, user } = useAuth();
  const query = useBloodRequest(Number.isFinite(id) && id > 0 ? id : undefined);
  const myRequests = useMyRequests(
    { search: String(id), page_size: 50 },
    status === 'authed' && Number.isFinite(id),
  );
  const accept = useAcceptRequest();
  const reject = useRejectRequest();
  const complete = useCompleteRequest();
  const cancel = useCancelRequest();
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);

  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-12">
        <QueryError error={new Error('Invalid request id.')} title="Request not found" />
      </div>
    );
  }

  if (query.isPending) {
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6">
        <PageLoading label="Loading request" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6">
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Request not found" />
        <div className="mt-6">
          <Link to="/requests" className={buttonClassName({ variant: 'secondary' })}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to requests
          </Link>
        </div>
      </div>
    );
  }

  const request = query.data;
  if (!request) return null;

  const isOwner = Boolean(myRequests.data?.requests.some((item) => item.id === request.id));
  const isAdmin = user?.role === 'admin';
  const ownershipLoading = status === 'authed' && myRequests.isPending && !isAdmin;
  const canManage = isAdmin || (!ownershipLoading && isOwner);
  const acceptedDonorIsMe =
    status === 'authed' &&
    request.accepted_donor !== null &&
    request.accepted_donor.id === user?.donor_id;
  const isFinal = ['donation_completed', 'request_closed', 'cancelled'].includes(request.status);
  const isOpen = request.status === 'pending' || request.status === 'donor_found';
  const canDonate =
    status === 'authed' &&
    !ownershipLoading &&
    Boolean(user?.can_donate) &&
    isOpen &&
    !isOwner;

  function runConfirm() {
    if (!confirm) return;
    const onSuccess = (message: string) => {
      toast.success(message);
      setConfirm(null);
    };
    const onError = (error: Error) => toast.error(error.message);

    if (confirm === 'accept') {
      accept.mutate(request.id, { onSuccess: (response) => onSuccess(response.message), onError });
    }
    if (confirm === 'reject') {
      reject.mutate(request.id, { onSuccess: (response) => onSuccess(response.message), onError });
    }
    if (confirm === 'complete') {
      complete.mutate(request.id, { onSuccess: (response) => onSuccess(response.message), onError });
    }
    if (confirm === 'cancel') {
      cancel.mutate(request.id, { onSuccess: (response) => onSuccess(response.message), onError });
    }
  }

  const pendingAction =
    confirm === 'accept'
      ? accept.isPending
      : confirm === 'reject'
        ? reject.isPending
        : confirm === 'complete'
          ? complete.isPending
          : cancel.isPending;

  const confirmCopy: Record<ConfirmKind, { title: string; description: string; label: string }> = {
    accept: {
      title: 'Accept this request?',
      description:
        'The requester will see your name and phone number so they can coordinate the donation.',
      label: 'Accept request',
    },
    reject: {
      title: acceptedDonorIsMe ? 'Withdraw your acceptance?' : 'Decline this request?',
      description: acceptedDonorIsMe
        ? 'The request reopens as pending for other donors, and you will no longer be shown as the accepted donor.'
        : 'It will stay open for other donors. You can accept it later if it is still open.',
      label: acceptedDonorIsMe ? 'Withdraw acceptance' : 'Decline',
    },
    complete: {
      title: 'Mark as completed?',
      description:
        'This records the donation as completed and notifies the donor if one accepted. It cannot be undone from here.',
      label: 'Mark completed',
    },
    cancel: {
      title: 'Cancel this request?',
      description:
        'The request stays in your history with a cancelled status. Donors will no longer see it as open.',
      label: 'Cancel request',
    },
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <Link to="/requests" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to requests
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line p-6">
            <div className="flex flex-wrap items-center gap-2">
              <BloodGroupBadge group={request.blood_group} />
              <UrgencyBadge urgency={request.urgency} />
              <StatusBadge status={request.status} />
              {isOwner ? <span className="text-[12px] font-medium text-muted">Your request</span> : null}
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {request.title || 'Blood request'}
            </h1>
            <p className="mt-1 text-sm text-muted">
              For {request.patient_name} · {request.required_bags}{' '}
              {pluralize(request.required_bags, 'bag')} needed
            </p>
          </div>

          <dl className="grid gap-5 p-6 sm:grid-cols-2">
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                Hospital
              </dt>
              <dd className="mt-1 flex items-start gap-2 text-ink">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                <span>
                  <span className="block font-medium">{request.hospital_name}</span>
                  <span className="block text-sm text-muted">{request.hospital_location}</span>
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                Required date
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-ink">
                <CalendarDays className="size-4 text-muted" aria-hidden="true" />
                {request.required_date}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                Contact
              </dt>
              <dd className="mt-1 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${request.contact_number}`}
                  className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {request.contact_number}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                Posted
              </dt>
              <dd className="mt-1 text-ink">{formatDateTime(request.created_at)}</dd>
            </div>
            {request.additional_info ? (
              <div className="sm:col-span-2">
                <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                  Additional information
                </dt>
                <dd className="mt-1 whitespace-pre-line rounded-input bg-surface-2 px-3 py-2.5 text-sm text-ink">
                  {request.additional_info}
                </dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-lg font-semibold">Status</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusBadge status={request.status} />
              <UrgencyBadge urgency={request.urgency} />
            </div>
            <p className="mt-3 text-sm text-muted">
              {isFinal
                ? 'This request is in a final state. Editing and donation actions are closed.'
                : isOpen
                  ? 'A donor can accept this request while it is open.'
                  : 'A donor has accepted this request. Coordinate the donation with them.'}
            </p>
          </Card>

          {request.accepted_donor ? (
            <Card className="p-5">
              <h2 className="text-lg font-semibold">Accepted donor</h2>
              <div className="mt-3 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary">
                  <UserRound className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">{request.accepted_donor.name}</p>
                  <p className="text-sm text-muted">
                    {request.accepted_donor.blood_group}
                    {request.accepted_donor.location ? ` · ${request.accepted_donor.location}` : ''}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`tel:${request.accepted_donor.phone}`}
                  className={buttonClassName({ variant: 'secondary', size: 'sm' })}
                >
                  <Phone className="size-3.5" aria-hidden="true" />
                  {request.accepted_donor.phone}
                </a>
              </div>
            </Card>
          ) : null}

          <Card className="p-5">
            <h2 className="text-lg font-semibold">Actions</h2>
            {status !== 'authed' ? (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-muted">Sign in to accept this request or manage it.</p>
                <Link to="/login" className={buttonClassName({ className: 'w-full' })}>
                  Sign in
                </Link>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                {canDonate ? (
                  <>
                    <Button onClick={() => setConfirm('accept')}>Accept request</Button>
                    <Button variant="secondary" onClick={() => setConfirm('reject')}>
                      Decline
                    </Button>
                  </>
                ) : null}

                {acceptedDonorIsMe && request.status === 'donor_accepted' ? (
                  <Button variant="secondary" onClick={() => setConfirm('reject')}>
                    Withdraw acceptance
                  </Button>
                ) : null}

                {status === 'authed' && !isOwner && !user?.can_donate && isOpen ? (
                  <Link to="/donor" className={buttonClassName({ variant: 'secondary' })}>
                    Become a donor to accept
                  </Link>
                ) : null}

                {ownershipLoading ? (
                  <p className="text-sm text-muted">Checking your access…</p>
                ) : null}

                {canManage ? (
                  <>
                    {request.status === 'pending' ? (
                      <Link
                        to={`/my-requests/${request.id}/edit`}
                        className={buttonClassName({ variant: 'secondary' })}
                      >
                        <ClipboardList className="size-4" aria-hidden="true" />
                        Edit request
                      </Link>
                    ) : null}
                    {!isFinal ? (
                      <>
                        <Button variant="secondary" onClick={() => setConfirm('complete')}>
                          Mark as completed
                        </Button>
                        <Button variant="danger-ghost" onClick={() => setConfirm('cancel')}>
                          Cancel request
                        </Button>
                      </>
                    ) : null}
                  </>
                ) : null}

                {!canDonate && !canManage && !ownershipLoading && !acceptedDonorIsMe ? (
                  <p className="text-sm text-muted">
                    You can view this request but cannot act on it.
                  </p>
                ) : null}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-semibold">Need to request blood?</h2>
            <p className="mt-1 text-sm text-muted">
              Create a request and matching donors are notified immediately.
            </p>
            <Link
              to="/requests/new"
              className={buttonClassName({ variant: 'secondary', className: 'mt-3 w-full' })}
            >
              <Droplets className="size-4" aria-hidden="true" />
              Request blood
            </Link>
          </Card>
        </div>
      </div>

      {confirm ? (
        <ConfirmDialog
          open
          onClose={() => setConfirm(null)}
          onConfirm={runConfirm}
          title={confirmCopy[confirm].title}
          description={confirmCopy[confirm].description}
          confirmLabel={confirmCopy[confirm].label}
          loading={pendingAction}
          tone={confirm === 'cancel' ? 'danger' : 'primary'}
        />
      ) : null}
    </div>
  );
}
