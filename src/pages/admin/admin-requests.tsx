import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminDeleteRequest, useAdminRequests, useAdminSetStatus } from '@/hooks/useAdmin';
import {
  ADMIN_REQUEST_PAGE_SIZE,
  REQUEST_STATUSES,
  STATUS_LABELS,
  URGENCIES,
  URGENCY_LABELS,
} from '@/config/constants';
import { getStringParam, updateParams } from '@/lib/searchParams';
import { PageHeader } from '@/components/layout/page-header';
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from '@/components/domain/badges';
import { FilterPanel, SearchInput } from '@/components/domain/filters';
import { QueryError } from '@/components/domain/query-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/modal';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/format';
import type { AdminRequest, RequestStatus, Urgency } from '@/types/api';

export default function AdminRequestsPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState<AdminRequest | null>(null);

  const status = getStringParam(params, 'status') ?? '';
  const urgency = getStringParam(params, 'urgency') ?? '';

  const query = useAdminRequests({
    status: status ? (status as RequestStatus) : undefined,
    urgency: urgency ? (urgency as Urgency) : undefined,
  });
  const setStatus = useAdminSetStatus();
  const deleteRequest = useAdminDeleteRequest();

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return query.data ?? [];
    return (query.data ?? []).filter((request) =>
      [request.title, request.patient_name, request.hospital_name, String(request.id)]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }, [query.data, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_REQUEST_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * ADMIN_REQUEST_PAGE_SIZE,
    safePage * ADMIN_REQUEST_PAGE_SIZE,
  );

  function update(patch: Record<string, string | undefined>) {
    setPage(1);
    setParams(updateParams(params, patch));
  }

  function clear() {
    setSearch('');
    setPage(1);
    setParams(new URLSearchParams());
  }

  function changeStatus(request: AdminRequest, next: RequestStatus) {
    setStatus.mutate(
      { id: request.id, status: next },
      {
        onSuccess: (response) => toast.success(response.message),
        onError: (error) => toast.error(error.message),
      },
    );
  }

  function runDelete() {
    if (!confirmDelete) return;
    deleteRequest.mutate(confirmDelete.id, {
      onSuccess: (response) => {
        toast.success(response.message);
        setConfirmDelete(null);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="All blood requests"
        description="Raw request rows, newest first. Not paginated by the API — search and paging here happen in the browser."
        actions={
          <Button variant="secondary" onClick={clear}>
            Clear filters
          </Button>
        }
      />

      <div className="mb-6">
        <FilterPanel
          activeCount={[search, status, urgency].filter(Boolean).length}
          onClear={clear}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search" htmlFor="admin-request-search">
              <SearchInput
                id="admin-request-search"
                value={search}
                onChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                placeholder="Patient, title, hospital, ID"
                label="Search all requests"
              />
            </Field>
            <Field label="Status" htmlFor="admin-request-status">
              <Select
                id="admin-request-status"
                value={status}
                onChange={(event) => update({ status: event.target.value || undefined })}
              >
                <option value="">Any status</option>
                {REQUEST_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Urgency" htmlFor="admin-request-urgency">
              <Select
                id="admin-request-urgency"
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
          </div>
        </FilterPanel>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {query.isPending ? 'Loading requests…' : `${filtered.length} requests`}
        </p>
        <p className="text-[13px] text-muted">20 per page · browser-side paging</p>
      </div>

      {query.isPending ? (
        <div className="space-y-2 rounded-card border border-line bg-surface p-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load requests" />
      ) : pageItems.length > 0 ? (
        <>
          <Card className="overflow-hidden">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-2 text-[12px] uppercase tracking-[0.06em] text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Request</th>
                    <th className="px-4 py-3 font-medium">Blood</th>
                    <th className="px-4 py-3 font-medium">Urgency</th>
                    <th className="px-4 py-3 font-medium">Hospital</th>
                    <th className="px-4 py-3 font-medium">Requester</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {pageItems.map((request) => (
                    <tr key={request.id} className="hover:bg-background/60">
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{request.title || `#${request.id}`}</p>
                        <p className="text-[12px] text-muted">
                          #{request.id} · {request.patient_name} · {formatDate(request.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <BloodGroupBadge group={request.blood_group} />
                      </td>
                      <td className="px-4 py-3">
                        <UrgencyBadge urgency={request.urgency} />
                      </td>
                      <td className="px-4 py-3 text-muted">
                        <p>{request.hospital_name}</p>
                        <p className="text-[12px]">{request.hospital_location}</p>
                      </td>
                      <td className="px-4 py-3 text-muted">#{request.requester_id}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <StatusBadge status={request.status} />
                          <Select
                            value={request.status}
                            aria-label={`Change status for request ${request.id}`}
                            disabled={setStatus.isPending && setStatus.variables?.id === request.id}
                            onChange={(event) =>
                              changeStatus(request, event.target.value as RequestStatus)
                            }
                            className="h-9 text-[13px]"
                          >
                            {REQUEST_STATUSES.map((value) => (
                              <option key={value} value={value}>
                                {STATUS_LABELS[value]}
                              </option>
                            ))}
                          </Select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="danger-ghost"
                          onClick={() => setConfirmDelete(request)}
                          aria-label={`Delete request ${request.id}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line md:hidden">
              {pageItems.map((request) => (
                <li key={request.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{request.title || `Request #${request.id}`}</p>
                      <p className="text-[12px] text-muted">
                        #{request.id} · {request.patient_name}
                      </p>
                    </div>
                    <BloodGroupBadge group={request.blood_group} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <UrgencyBadge urgency={request.urgency} />
                    <StatusBadge status={request.status} />
                  </div>
                  <p className="mt-2 text-[13px] text-muted">
                    {request.hospital_name} · {request.hospital_location}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Select
                      value={request.status}
                      aria-label={`Change status for request ${request.id}`}
                      disabled={setStatus.isPending && setStatus.variables?.id === request.id}
                      onChange={(event) =>
                        changeStatus(request, event.target.value as RequestStatus)
                      }
                      className="h-9 flex-1 text-[13px]"
                    >
                      {REQUEST_STATUSES.map((value) => (
                        <option key={value} value={value}>
                          {STATUS_LABELS[value]}
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="danger-ghost"
                      onClick={() => setConfirmDelete(request)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <div className="mt-6">
            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={ADMIN_REQUEST_PAGE_SIZE}
              onChange={setPage}
            />
          </div>
        </>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title="No requests match"
          description="Try clearing the status, urgency, or search filters."
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={runDelete}
        title="Delete this request permanently?"
        description={
          confirmDelete
            ? `Request #${confirmDelete.id} (“${confirmDelete.title || confirmDelete.patient_name}”) will be removed. Use this only for spam or fake requests.`
            : ''
        }
        confirmLabel="Delete request"
        loading={deleteRequest.isPending}
      />
    </div>
  );
}
