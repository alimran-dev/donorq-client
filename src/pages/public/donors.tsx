import { useSearchParams } from 'react-router-dom';
import { Users } from 'lucide-react';
import { useDonorsSearch } from '@/hooks/useDonors';
import {
  BLOOD_GROUPS,
  DONOR_PAGE_SIZES,
  DONOR_SORT_LABELS,
  DONOR_SORTS,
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
import { DonorCard } from '@/components/domain/donor-card';
import { FilterPanel, SearchInput } from '@/components/domain/filters';
import { QueryError } from '@/components/domain/query-error';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { pluralize } from '@/lib/format';
import type { BloodGroup, DonorSearchParams } from '@/types/api';

export default function DonorsPage() {
  const [params, setParams] = useSearchParams();

  const bloodGroup = getStringParam(params, 'blood_group') ?? '';
  const location = getStringParam(params, 'location') ?? '';
  const name = getStringParam(params, 'name') ?? '';
  const availableOnly = getBooleanParam(params, 'available_only', true);
  const verifiedOnly = getBooleanParam(params, 'verified_only', false);
  const sortBy = oneOf(params.get('sort_by'), DONOR_SORTS, 'availability');
  const sortOrder = oneOf(params.get('sort_order'), SORT_ORDERS, 'desc');
  const pageSize = oneOf(
    String(getNumberParam(params, 'page_size', 10)),
    DONOR_PAGE_SIZES.map(String),
    '10',
  );
  const page = getNumberParam(params, 'page', 1);

  const queryParams: DonorSearchParams = {
    blood_group: bloodGroup ? (bloodGroup as BloodGroup) : undefined,
    location: location || undefined,
    name: name || undefined,
    available_only: availableOnly,
    verified_only: verifiedOnly,
    sort_by: sortBy,
    sort_order: sortOrder,
    page,
    page_size: Number(pageSize),
  };

  const query = useDonorsSearch(queryParams);
  const activeFilters = [bloodGroup, location, name, !availableOnly, verifiedOnly].filter(
    Boolean,
  ).length;

  function update(patch: Record<string, string | number | boolean | undefined | null>) {
    setParams(updateParams(params, { ...patch, page: patch.page ?? 1 }));
  }

  function clear() {
    setParams(new URLSearchParams());
  }

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <PageHeader
        eyebrow="Donor directory"
        title="Find a donor"
        description="Search by blood group, location, and availability. Contact details are provided by the public API — use them only to coordinate a donation."
        actions={
          <Button variant="secondary" onClick={clear}>
            Clear filters
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <FilterPanel activeCount={activeFilters} onClear={clear}>
            <div className="space-y-4">
              <Field label="Name" htmlFor="donor-name">
                <SearchInput
                  id="donor-name"
                  value={name}
                  onChange={(value) => update({ name: value || undefined })}
                  placeholder="Donor name"
                  label="Donor name"
                />
              </Field>
              <Field label="Blood group" htmlFor="donor-blood-group">
                <Select
                  id="donor-blood-group"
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
              <Field label="Location" htmlFor="donor-location">
                <Input
                  id="donor-location"
                  value={location}
                  onChange={(event) => update({ location: event.target.value || undefined })}
                  placeholder="Mirpur, Dhaka"
                />
              </Field>
              <div className="space-y-2">
                <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
                  <Checkbox
                    checked={availableOnly}
                    onChange={(event) => update({ available_only: event.target.checked })}
                  />
                  Available donors only
                </label>
                <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
                  <Checkbox
                    checked={verifiedOnly}
                    onChange={(event) => update({ verified_only: event.target.checked })}
                  />
                  Verified donors only
                </label>
              </div>
              <Field label="Sort by" htmlFor="donor-sort">
                <Select
                  id="donor-sort"
                  value={sortBy}
                  onChange={(event) => update({ sort_by: event.target.value })}
                >
                  {DONOR_SORTS.map((value) => (
                    <option key={value} value={value}>
                      {DONOR_SORT_LABELS[value]}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Order" htmlFor="donor-order">
                  <Select
                    id="donor-order"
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
                <Field label="Per page" htmlFor="donor-page-size">
                  <Select
                    id="donor-page-size"
                    value={pageSize}
                    onChange={(event) => update({ page_size: event.target.value })}
                  >
                    {DONOR_PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </div>
          </FilterPanel>
        </aside>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">
              {query.isPending
                ? 'Searching donors…'
                : `${query.data?.total_found ?? 0} ${pluralize(query.data?.total_found ?? 0, 'donor')} found`}
            </p>
            <div className="md:hidden">
              <SearchInput
                value={name}
                onChange={(value) => update({ name: value || undefined })}
                placeholder="Search donors"
                label="Search donors"
              />
            </div>
          </div>

          {query.isPending ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-3 rounded-card border border-line bg-surface p-5">
                  <Skeleton className="h-11 w-11 rounded-full" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : query.isError ? (
            <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load donors" />
          ) : query.data && query.data.donors.length > 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {query.data.donors.map((donor) => (
                  <DonorCard key={donor.id} donor={donor} />
                ))}
              </div>
              <div className="mt-6">
                <Pagination
                  page={query.data.pagination.page}
                  totalPages={query.data.pagination.total_pages}
                  totalItems={query.data.pagination.total_items}
                  pageSize={query.data.pagination.page_size}
                  hasNext={query.data.pagination.has_next}
                  hasPrev={query.data.pagination.has_prev}
                  onChange={(next) => update({ page: next })}
                />
              </div>
            </>
          ) : (
            <EmptyState
              icon={Users}
              title="No donors match these filters"
              description="Try a nearby location, any blood group, or include unavailable donors."
              action={
                <Button variant="secondary" onClick={clear}>
                  Clear filters
                </Button>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
