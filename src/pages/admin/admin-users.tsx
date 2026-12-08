import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import {
  useAdminUsers,
  useDeleteUser,
  useDemoteAdmin,
  usePromoteAdmin,
  useToggleUserActive,
} from '@/hooks/useAdmin';
import {
  ADMIN_USER_PAGE_SIZES,
  ADMIN_USER_SORT_LABELS,
  ADMIN_USER_SORTS,
  ROLES,
  ROLE_LABELS,
  SORT_ORDERS,
  SORT_ORDER_LABELS,
} from '@/config/constants';
import {
  getBooleanParam,
  getNumberParam,
  getStringParam,
  oneOf,
  updateParams,
} from '@/lib/searchParams';
import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/domain/query-error';
import { FilterPanel, SearchInput } from '@/components/domain/filters';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/modal';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/format';
import type { AdminUser, AdminUsersParams, Role } from '@/types/api';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const [confirmDelete, setConfirmDelete] = useState<AdminUser | null>(null);

  const role = getStringParam(params, 'role') ?? '';
  const name = getStringParam(params, 'name') ?? '';
  const activeFilter = params.get('is_active');
  const isActive = activeFilter === null ? undefined : getBooleanParam(params, 'is_active', true);
  const sortBy = oneOf(params.get('sort_by'), ADMIN_USER_SORTS, 'id');
  const sortOrder = oneOf(params.get('sort_order'), SORT_ORDERS, 'asc');
  const pageSize = oneOf(
    String(getNumberParam(params, 'page_size', 20)),
    ADMIN_USER_PAGE_SIZES.map(String),
    '20',
  );
  const page = getNumberParam(params, 'page', 1);

  const queryParams: AdminUsersParams = {
    role: role ? (role as Role) : undefined,
    name: name || undefined,
    is_active: isActive,
    sort_by: sortBy,
    sort_order: sortOrder,
    page,
    page_size: Number(pageSize),
  };

  const query = useAdminUsers(queryParams);
  const toggleActive = useToggleUserActive();
  const deleteUser = useDeleteUser();
  const promote = usePromoteAdmin();
  const demote = useDemoteAdmin();

  const activeFilters = [role, name, activeFilter !== null].filter(Boolean).length;

  function update(patch: Record<string, string | number | boolean | undefined | null>) {
    setParams(updateParams(params, { ...patch, page: patch.page ?? 1 }));
  }

  function clear() {
    setParams(new URLSearchParams());
  }

  function runToggle(target: AdminUser) {
    toggleActive.mutate(target.id, {
      onSuccess: (response) => toast.success(response.message),
      onError: (error) => toast.error(error.message),
    });
  }

  function runDelete() {
    if (!confirmDelete) return;
    deleteUser.mutate(confirmDelete.id, {
      onSuccess: (response) => {
        toast.success(response.message);
        setConfirmDelete(null);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  function runPromote(target: AdminUser) {
    promote.mutate(target.id, {
      onSuccess: (response) => toast.success(response.message),
      onError: (error) => toast.error(error.message),
    });
  }

  function runDemote(target: AdminUser) {
    demote.mutate(target.id, {
      onSuccess: (response) => toast.success(response.message),
      onError: (error) => toast.error(error.message),
    });
  }

  const actionsDisabled = toggleActive.isPending || deleteUser.isPending || promote.isPending || demote.isPending;

  function actionsFor(target: AdminUser) {
    const isAdminTarget = target.role === 'admin';
    const isSelf = target.id === currentUser?.id;
    return (
      <div className="flex flex-wrap justify-end gap-1.5">
        <Button
          size="sm"
          variant="ghost"
          disabled={isAdminTarget || actionsDisabled}
          onClick={() => runToggle(target)}
          title={isAdminTarget ? 'Admins cannot be deactivated.' : undefined}
        >
          {target.is_active ? 'Deactivate' : 'Activate'}
        </Button>
        {isAdminTarget ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={isSelf || actionsDisabled}
            onClick={() => runDemote(target)}
            title={isSelf ? 'You cannot demote yourself.' : undefined}
          >
            Demote
          </Button>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            disabled={actionsDisabled}
            onClick={() => runPromote(target)}
          >
            Make admin
          </Button>
        )}
        <Button
          size="sm"
          variant="danger-ghost"
          disabled={isAdminTarget || actionsDisabled}
          onClick={() => setConfirmDelete(target)}
          title={isAdminTarget ? 'Admins cannot be deleted.' : undefined}
        >
          Delete
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="User management"
        description="Activate accounts, promote admins, and remove users. Admin accounts are protected by the server."
        actions={
          <Button variant="secondary" onClick={clear}>
            Clear filters
          </Button>
        }
      />

      <div className="mb-6">
        <FilterPanel activeCount={activeFilters} onClear={clear}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search by name" htmlFor="admin-user-name">
              <SearchInput
                id="admin-user-name"
                value={name}
                onChange={(value) => update({ name: value || undefined })}
                placeholder="Name"
                label="Search users by name"
              />
            </Field>
            <Field label="Role" htmlFor="admin-user-role">
              <Select
                id="admin-user-role"
                value={role}
                onChange={(event) => update({ role: event.target.value || undefined })}
              >
                <option value="">Any role</option>
                {ROLES.map((value) => (
                  <option key={value} value={value}>
                    {ROLE_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status" htmlFor="admin-user-active">
              <Select
                id="admin-user-active"
                value={activeFilter ?? ''}
                onChange={(event) =>
                  update({
                    is_active: event.target.value === '' ? undefined : event.target.value,
                  })
                }
              >
                <option value="">Any status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </Select>
            </Field>
            <Field label="Sort by" htmlFor="admin-user-sort">
              <Select
                id="admin-user-sort"
                value={sortBy}
                onChange={(event) => update({ sort_by: event.target.value })}
              >
                {ADMIN_USER_SORTS.map((value) => (
                  <option key={value} value={value}>
                    {ADMIN_USER_SORT_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Order" htmlFor="admin-user-order">
              <Select
                id="admin-user-order"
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
            <Field label="Per page" htmlFor="admin-user-page-size">
              <Select
                id="admin-user-page-size"
                value={pageSize}
                onChange={(event) => update({ page_size: event.target.value })}
              >
                {ADMIN_USER_PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </FilterPanel>
      </div>

      {query.isPending ? (
        <div className="space-y-2 rounded-card border border-line bg-surface p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load users" />
      ) : query.data && query.data.users.length > 0 ? (
        <>
          <Card className="overflow-hidden">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-2 text-[12px] uppercase tracking-[0.06em] text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Location</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {query.data.users.map((target) => (
                    <tr key={target.id} className="hover:bg-background/60">
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{target.name}</p>
                        <p className="text-[12px] text-muted">@{target.username} · {target.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            target.role === 'admin'
                              ? 'inline-flex items-center gap-1 rounded-pill bg-primary-soft px-2.5 py-1 text-[12px] font-medium text-primary'
                              : 'text-muted'
                          }
                        >
                          {target.role === 'admin' ? (
                            <ShieldCheck className="size-3.5" aria-hidden="true" />
                          ) : null}
                          {ROLE_LABELS[target.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{target.location}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            target.is_active
                              ? 'text-[12px] font-medium text-success'
                              : 'text-[12px] font-medium text-danger'
                          }
                        >
                          {target.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDate(target.created_at)}</td>
                      <td className="px-4 py-3">{actionsFor(target)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line md:hidden">
              {query.data.users.map((target) => (
                <li key={target.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{target.name}</p>
                      <p className="text-[12px] text-muted">@{target.username}</p>
                    </div>
                    <span
                      className={
                        target.role === 'admin'
                          ? 'rounded-pill bg-primary-soft px-2.5 py-1 text-[12px] font-medium text-primary'
                          : 'text-[12px] text-muted'
                      }
                    >
                      {ROLE_LABELS[target.role]}
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
                    <div>
                      <dt className="text-muted">Location</dt>
                      <dd>{target.location}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Status</dt>
                      <dd className={target.is_active ? 'text-success' : 'text-danger'}>
                        {target.is_active ? 'Active' : 'Inactive'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Joined</dt>
                      <dd>{formatDate(target.created_at)}</dd>
                    </div>
                  </dl>
                  <div className="mt-3">{actionsFor(target)}</div>
                </li>
              ))}
            </ul>
          </Card>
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
        <EmptyState icon={Users} title="No users match" description="Adjust the filters to see more accounts." />
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={runDelete}
        title="Delete this user?"
        description={
          confirmDelete
            ? `“${confirmDelete.name}” (${confirmDelete.email}) will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete user"
        loading={deleteUser.isPending}
      />
    </div>
  );
}
