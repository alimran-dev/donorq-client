import { Activity, Droplets, HeartPulse, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { useAdminDashboard } from '@/hooks/useAdmin';
import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/domain/query-error';
import { BloodGroupChart, ChartCard, EmergencyDonut, LocationBars } from '@/components/domain/charts';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
  const query = useAdminDashboard();

  if (query.isPending) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-card" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-card" />
          ))}
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <QueryError
        error={query.error}
        onRetry={() => void query.refetch()}
        title="Could not load platform statistics"
      />
    );
  }

  const { overview, charts } = query.data;

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Platform overview"
        description="Live counts and distribution across donors and requests."
        actions={
          <Button
            variant="secondary"
            onClick={() => void query.refetch()}
            loading={query.isFetching}
            leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}
          >
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={overview.total_users} icon={Users} />
        <StatCard label="Total donors" value={overview.total_donors} icon={Droplets} tone="teal" />
        <StatCard label="Active donors" value={overview.active_donors} icon={HeartPulse} tone="teal" />
        <StatCard label="Blood requests" value={overview.blood_requests} icon={Activity} tone="neutral" />
        <StatCard label="Emergency requests" value={overview.emergency_requests} icon={ShieldCheck} tone="amber" />
        <StatCard label="Pending requests" value={overview.pending_requests} icon={Activity} tone="amber" />
        <StatCard label="Completed" value={overview.completed_requests} icon={HeartPulse} tone="teal" />
        <StatCard
          label="Emergency share"
          value={
            overview.blood_requests
              ? `${Math.round((overview.emergency_requests / overview.blood_requests) * 100)}%`
              : '0%'
          }
          hint="Of all requests"
          icon={Droplets}
          tone="primary"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ChartCard title="Blood group distribution" description="Donors and requests by group.">
          <BloodGroupChart
            donors={charts.blood_group_distribution.donors}
            requests={charts.blood_group_distribution.requests}
          />
        </ChartCard>

        <ChartCard title="Emergency vs normal" description="Request urgency split.">
          <EmergencyDonut
            emergency={charts.emergency_vs_normal.emergency}
            normal={charts.emergency_vs_normal.normal}
          />
        </ChartCard>

        <ChartCard title="Requests by location" description="Top 10 hospital locations.">
          <LocationBars data={charts.requests_by_location} />
        </ChartCard>
      </div>
    </div>
  );
}
