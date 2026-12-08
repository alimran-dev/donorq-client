import { useSearchParams } from 'react-router-dom';
import { BadgeCheck, Droplets, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useDonorsSearch } from '@/hooks/useDonors';
import { useVerifyDonor } from '@/hooks/useAdmin';
import { BLOOD_GROUPS } from '@/config/constants';
import {
  getNumberParam,
  getStringParam,
  updateParams,
} from '@/lib/searchParams';
import { PageHeader } from '@/components/layout/page-header';
import { BloodGroupBadge, VerifiedBadge } from '@/components/domain/badges';
import { FilterPanel, SearchInput } from '@/components/domain/filters';
import { QueryError } from '@/components/domain/query-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatLastDonation } from '@/lib/format';
import type { BloodGroup } from '@/types/api';

export default function AdminDonorsPage() {
  const [params, setParams] = useSearchParams();
  const verify = useVerifyDonor();

  const name = getStringParam(params, 'name') ?? '';
  const bloodGroup = getStringParam(params, 'blood_group') ?? '';
  const page = getNumberParam(params, 'page', 1);

  const query = useDonorsSearch({
    available_only: false,
    verified_only: false,
    name: name || undefined,
    blood_group: bloodGroup ? (bloodGroup as BloodGroup) : undefined,
    page,
    page_size: 100,
  });

  function update(patch: Record<string, string | number | undefined>) {
    setParams(updateParams(params, { ...patch, page: patch.page ?? 1 }));
  }

  function clear() {
    setParams(new URLSearchParams());
  }

  function runVerify(id: number) {
    verify.mutate(id, {
      onSuccess: (response) => toast.success(response.message),
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Donor verification"
        description="Toggle the verified badge. There is no admin donor-list endpoint, so this view uses the public donor directory with availability off."
        actions={
          <Button variant="secondary" onClick={clear}>
            Clear filters
          </Button>
        }
      />

      <div className="mb-6">
        <FilterPanel activeCount={[name, bloodGroup].filter(Boolean).length} onClear={clear}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Search by name" htmlFor="admin-donor-name">
              <SearchInput
                id="admin-donor-name"
                value={name}
                onChange={(value) => update({ name: value || undefined })}
                placeholder="Donor name"
                label="Search donors by name"
              />
            </Field>
            <Field label="Blood group" htmlFor="admin-donor-blood-group">
              <Select
                id="admin-donor-blood-group"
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
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load donors" />
      ) : query.data && query.data.donors.length > 0 ? (
        <>
          <Card className="overflow-hidden">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-2 text-[12px] uppercase tracking-[0.06em] text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Donor</th>
                    <th className="px-4 py-3 font-medium">Blood</th>
                    <th className="px-4 py-3 font-medium">Location</th>
                    <th className="px-4 py-3 font-medium">Donations</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {query.data.donors.map((donor) => (
                    <tr key={donor.id} className="hover:bg-background/60">
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{donor.name}</p>
                        <p className="text-[12px] text-muted">{donor.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <BloodGroupBadge group={donor.blood_group} />
                      </td>
                      <td className="px-4 py-3 text-muted">{donor.location}</td>
                      <td className="px-4 py-3 text-muted">
                        {donor.total_donations} · {formatLastDonation(donor.last_donation_date)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            donor.availability
                              ? 'text-[12px] font-medium text-success'
                              : 'text-[12px] font-medium text-muted'
                          }
                        >
                          {donor.availability ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <VerifiedBadge verified={donor.verified} />
                          <Button
                            size="sm"
                            variant={donor.verified ? 'ghost' : 'secondary'}
                            loading={verify.isPending && verify.variables === donor.id}
                            onClick={() => runVerify(donor.id)}
                          >
                            {donor.verified ? 'Unverify' : 'Verify'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line md:hidden">
              {query.data.donors.map((donor) => (
                <li key={donor.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{donor.name}</p>
                      <p className="text-[12px] text-muted">{donor.location}</p>
                    </div>
                    <BloodGroupBadge group={donor.blood_group} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <VerifiedBadge verified={donor.verified} />
                    <span
                      className={
                        donor.availability
                          ? 'text-[12px] font-medium text-success'
                          : 'text-[12px] font-medium text-muted'
                      }
                    >
                      {donor.availability ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="text-[13px] text-muted">
                      {donor.total_donations} donations
                    </p>
                    <Button
                      size="sm"
                      variant={donor.verified ? 'ghost' : 'secondary'}
                      loading={verify.isPending && verify.variables === donor.id}
                      onClick={() => runVerify(donor.id)}
                    >
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      {donor.verified ? 'Unverify' : 'Verify'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {query.data.total_found} donors · showing up to 100 per page
            </p>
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
          title="No donors found"
          description="The donor directory is empty or the filters are too narrow."
        />
      )}

      <p className="mt-6 flex items-center gap-2 text-[13px] text-muted">
        <Droplets className="size-4" aria-hidden="true" />
        Verification is a manual trust signal; it does not change matching.
      </p>
    </div>
  );
}
