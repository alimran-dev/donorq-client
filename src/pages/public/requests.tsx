import { Link, useSearchParams } from 'react-router-dom';
import { Droplets, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useOpenRequests } from '@/hooks/useRequests';
import {
  BLOOD_GROUPS,
  OPEN_REQUEST_SORT_LABELS,
  OPEN_REQUEST_SORTS,
  REQUEST_PAGE_SIZES,
  SORT_ORDERS,
  SORT_ORDER_LABELS,
  URGENCIES,
  URGENCY_LABELS,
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
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { CardListSkeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { pluralize } from '@/lib/format';
import type { BloodGroup, OpenRequestsParams, Urgency } from '@/types/api';

export default function RequestsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();

  const search = getStringParam(params, 'search') ?? '';
  const bloodGroup = getStringParam(params, 'blood_group') ?? '';
  const location = getStringParam(params, 'location') ?? '';
  const urgency = getStringParam(params, 'urgency') ?? '';
  const sortBy = oneOf(params.get('sort_by'), OPEN_REQUEST_SORTS, 'urgency');
  const sortOrder = oneOf(params.get('sort_order'), SORT_ORDERS, 'asc');
  const pageSize = oneOf(
    String(getNumberParam(params, 'page_size', 10)),
    REQUEST_PAGE_SIZES.map(String),
    '10',
  );
  const page = getNumberParam(params, 'page', 1);

  const queryParams: OpenRequestsParams = {
    search: search || undefined,
    blood_group: bloodGroup ? (bloodGroup as BloodGroup) : undefined,
    location: location || undefined,
    urgency: urgency ? (urgency as Urgency) : undefined,
    sort_by: sortBy,
    sort_order: sortOrder,
    page,
    page_size: Number(pageSize),
  };

  const query = useOpenRequests(queryParams);
  const activeFilters = [search, bloodGroup, location, urgency].filter(Boolean).length;

  function update(patch: Record<string, string | number | undefined>) {
    setParams(updateParams(params, { ...patch, page: patch.page ?? 1 }));
  }

  function clear() {
    setParams(new URLSearchParams());
  }

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <PageHeader
        eyebrow="Live feed"
        title="Open blood requests"
        description="Pending requests from across the network. Emergencies surface first — accept one only if you can donate."
        actions={
          <>
            <Button variant="secondary" onClick={clear}>
              Clear filters
            </Button>
            <Link to="/requests/new" className={buttonClassName()}>
              <Plus className="size-4" aria-hidden="true" />
              Request blood
            </Link>
          </>
        }
      />

      <div className="mb-6">
        <FilterPanel activeCount={activeFilters} onClear={clear}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search" htmlFor="request-search">
              <SearchInput
                id="request-search"
                value={search}
                onChange={(value) => update({ search: value || undefined })}
                placeholder="Patient, hospital, or ID"
                label="Search requests"
              />
            </Field>
            <Field label="Blood group" htmlFor="request-blood-group">
              <Select
                id="request-blood-group"
                value={bloodGroup}
                onChange={(event) => update({ blood_group: event.target.value || undefined })}
              >
                <option value="">Any blood group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Location" htmlFor="request-location">
              <Input
                id="request-location"
                value={location}
                onChange={(event) => update({ location: event.target.value || undefined })}
                placeholder="Hospital location"
              />
            </Field>
            <Field label="Urgency" htmlFor="request-urgency">
              <Select
                id="request-urgency"
                value={urgency}
                onChange={(event) => update({ urgency: event.target.value || undefined })}
              >
                <option value="">Any urgency</option>
                {URGENCIES.map((value) => (
                  <option key={value} value={value}>
                    {URGENCY_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Sort by" htmlFor="request-sort">
              <Select
                id="request-sort"
                value={sortBy}
                onChange={(event) => update({ sort_by: event.target.value })}
              >
                {OPEN_REQUEST_SORTS.map((value) => (
                  <option key={value} value={value}>
                    {OPEN_REQUEST_SORT_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Order" htmlFor="request-order">
              <Select
                id="request-order"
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
            <Field label="Per page" htmlFor="request-page-size">
              <Select
                id="request-page-size"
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
        </FilterPanel>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {query.isPending
            ? 'Loading requests…'
            : `${query.data?.pagination.total_items ?? 0} open ${pluralize(query.data?.pagination.total_items ?? 0, 'request')}`}
        </p>
        <p className="text-[13px] text-muted">Sorted {sortOrder === 'asc' ? 'emergency first' : 'by selected order'}</p>
      </div>

      {query.isPending ? (
        <CardListSkeleton count={4} />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load requests" />
      ) : query.data && query.data.requests.length > 0 ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {query.data.requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                to={`/requests/${request.id}`}
                isOwner={Boolean(user && request.requester_id === user.id)}
              />
            ))}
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
          icon={Droplets}
          title="No open requests match"
          description="Widen the filters, or create a request if you need blood."
          action={
            <Link to="/requests/new" className={buttonClassName()}>
              Request blood
            </Link>
          }
        />
      )}
    </div>
  );
}
