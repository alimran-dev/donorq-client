import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  useCancelRequest,
  useCompleteRequest,
  useMyRequests,
} from '@/hooks/useRequests';
import {
  MY_REQUEST_SORT_LABELS,
  MY_REQUEST_SORTS,
  REQUEST_PAGE_SIZES,
  REQUEST_STATUSES,
  SORT_ORDERS,
  SORT_ORDER_LABELS,
  STATUS_LABELS,
} from '@/config/constants';
import {
  getNumberParam,
  getStringParam,
  oneOf,
  updateParams,
} from '@/lib/searchParams';
import { FilterPanel, SearchInput } from '@/components/domain/filters';
import { RequestCard } from '@/components/domain/request-card';
import { QueryError } from '@/components/domain/query-error';
import { PageHeader } from '@/components/layout/page-header';
import { Button, buttonClassName } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/modal';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { CardListSkeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { pluralize } from '@/lib/format';
import type { MyRequestsParams, RequestStatus } from '@/types/api';

type ConfirmAction = { kind: 'complete' | 'cancel'; id: number; title: string } | null;

export default function MyRequestsPage() {
  const [params, setParams] = useSearchParams();
  const complete = useCompleteRequest();
  const cancel = useCancelRequest();
  const [confirm, setConfirm] = useState<ConfirmAction>(null);

  const search = getStringParam(params, 'search') ?? '';
  const reqStatus = getStringParam(params, 'req_status') ?? '';
  const sortBy = oneOf(params.get('sort_by'), MY_REQUEST_SORTS, 'newest');
  const sortOrder = oneOf(params.get('sort_order'), SORT_ORDERS, 'desc');
  const pageSize = oneOf(
    String(getNumberParam(params, 'page_size', 10)),
    REQUEST_PAGE_SIZES.map(String),
    '10',
  );
  const page = getNumberParam(params, 'page', 1);

  const queryParams: MyRequestsParams = {
    search: search || undefined,
    req_status: reqStatus ? (reqStatus as RequestStatus) : undefined,
    sort_by: sortBy,
    sort_order: sortOrder,
    page,
    page_size: Number(pageSize),
  };

  const query = useMyRequests(queryParams);
  const activeFilters = [search, reqStatus].filter(Boolean).length;

  function update(patch: Record<string, string | number | undefined>) {
    setParams(updateParams(params, { ...patch, page: patch.page ?? 1 }));
  }

  function clear() {
    setParams(new URLSearchParams());
  }

  function runConfirm() {
    if (!confirm) return;
    const mutation = confirm.kind === 'complete' ? complete : cancel;
    mutation.mutate(confirm.id, {
      onSuccess: (response) => {
        toast.success(response.message);
        setConfirm(null);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <PageHeader
        eyebrow="Your requests"
        title="My blood requests"
        description="Track every request you created. Edit while pending, and mark it complete after the donation."
        actions={
          <>
            <Button variant="secondary" onClick={clear}>
              Clear filters
            </Button>
            <Link to="/requests/new" className={buttonClassName()}>
              <Plus className="size-4" aria-hidden="true" />
              New request
            </Link>
          </>
        }
      />

      <div className="mb-6">
        <FilterPanel activeCount={activeFilters} onClear={clear}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search" htmlFor="my-search">
              <SearchInput
                id="my-search"
                value={search}
                onChange={(value) => update({ search: value || undefined })}
                placeholder="Patient, title, hospital, or ID"
                label="Search my requests"
              />
            </Field>
            <Field label="Status" htmlFor="my-status">
              <Select
                id="my-status"
                value={reqStatus}
                onChange={(event) => update({ req_status: event.target.value || undefined })}
              >
                <option value="">Any status</option>
                {REQUEST_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Sort by" htmlFor="my-sort">
              <Select
                id="my-sort"
                value={sortBy}
                onChange={(event) => update({ sort_by: event.target.value })}
              >
                {MY_REQUEST_SORTS.map((value) => (
                  <option key={value} value={value}>
                    {MY_REQUEST_SORT_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Order" htmlFor="my-order">
                <Select
                  id="my-order"
                  value={sortOrder}
                  onChange={(event) => update({ sort_order: event.target.value })}
                >
                  {SORT_ORDERS.map((value) => (
                    <option key={value} value={value}>
                      {SORT_ORDER_LABELS[value]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Per page" htmlFor="my-page-size">
                <Select
                  id="my-page-size"
                  value={pageSize}
                  onChange={(event) => update({ page_size: event.target.value })}
                >
                  {REQUEST_PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>
        </FilterPanel>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {query.isPending
            ? 'Loading your requests…'
            : `${query.data?.pagination.total_items ?? 0} ${pluralize(query.data?.pagination.total_items ?? 0, 'request')}`}
        </p>
      </div>

      {query.isPending ? (
        <CardListSkeleton count={3} />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load your requests" />
      ) : query.data && query.data.requests.length > 0 ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {query.data.requests.map((request) => {
              const final = ['donation_completed', 'request_closed', 'cancelled'].includes(
                request.status,
              );
              return (
                <RequestCard
                  key={request.id}
                  request={request}
                  to={`/requests/${request.id}`}
                  action={
                    <>
                      {request.status === 'pending' ? (
                        <Link
                          to={`/my-requests/${request.id}/edit`}
                          className={buttonClassName({ variant: 'secondary', size: 'sm' })}
                        >
                          Edit
                        </Link>
                      ) : null}
                      {!final ? (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setConfirm({
                                kind: 'complete',
                                id: request.id,
                                title: request.title || `Request #${request.id}`,
                              })
                            }
                          >
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="danger-ghost"
                            onClick={() =>
                              setConfirm({
                                kind: 'cancel',
                                id: request.id,
                                title: request.title || `Request #${request.id}`,
                              })
                            }
                          >
                            Cancel
                          </Button>
                        </>
                      ) : null}
                    </>
                  }
                />
              );
            })}
          </div>
          <div className="mt-6">
            <Pagination
              page={query.data.pagination.page}
              totalPages={query.data.pagination.total_pages}
              totalItems={query.data.pagination.total_items}
              pageSize={query.data.pagination.page_size}
              onChange={(next) => update({ page: next })}
            />
          </div>
        </>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title="No requests here"
          description="Create your first request and matching donors will be notified."
          action={
            <Link to="/requests/new" className={buttonClassName()}>
              <Plus className="size-4" aria-hidden="true" />
              Request blood
            </Link>
          }
        />
      )}

      {confirm ? (
        <ConfirmDialog
          open
          onClose={() => setConfirm(null)}
          onConfirm={runConfirm}
          title={confirm.kind === 'complete' ? 'Mark as completed?' : 'Cancel this request?'}
          description={
            confirm.kind === 'complete'
              ? `“${confirm.title}” will be recorded as completed. If a donor accepted, the donation is added to their history.`
              : `“${confirm.title}” will move to cancelled. It stays in your history and disappears from the open feed.`
          }
          confirmLabel={confirm.kind === 'complete' ? 'Mark completed' : 'Cancel request'}
          loading={complete.isPending || cancel.isPending}
          tone={confirm.kind === 'cancel' ? 'danger' : 'primary'}
        />
      ) : null}
    </div>
  );
}
