import type { ReactNode } from 'react';
import { BLOOD_GROUPS } from '@/config/constants';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { BloodGroup } from '@/types/api';

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}

export function ChartCard({ title, description, children, action }: ChartCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex items-start justify-between gap-3">
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {action}
      </CardHeader>
      <div className="flex-1 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">{children}</div>
    </Card>
  );
}

export function BloodGroupChart({
  donors,
  requests,
}: {
  donors: Partial<Record<BloodGroup, number>>;
  requests: Partial<Record<BloodGroup, number>>;
}) {
  const values = BLOOD_GROUPS.flatMap((group) => [donors[group] ?? 0, requests[group] ?? 0]);
  const max = Math.max(1, ...values);
  const totalDonors = BLOOD_GROUPS.reduce((sum, group) => sum + (donors[group] ?? 0), 0);
  const totalRequests = BLOOD_GROUPS.reduce((sum, group) => sum + (requests[group] ?? 0), 0);

  return (
    <div>
      <div className="mb-4 flex items-center gap-4 text-[12px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-primary" aria-hidden="true" />
          Donors ({totalDonors})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-line-strong" aria-hidden="true" />
          Requests ({totalRequests})
        </span>
      </div>
      <div
        className="flex h-40 items-end gap-1.5 sm:gap-2"
        role="img"
        aria-label={`Blood group distribution: ${totalDonors} donors and ${totalRequests} requests across eight blood groups.`}
      >
        {BLOOD_GROUPS.map((group) => {
          const donorValue = donors[group] ?? 0;
          const requestValue = requests[group] ?? 0;
          return (
            <div key={group} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <div className="flex h-32 w-full items-end justify-center gap-0.5" aria-hidden="true">
                <div
                  className="w-3 rounded-t-sm bg-primary sm:w-3.5"
                  style={{ height: `${(donorValue / max) * 100}%` }}
                  title={`${group} donors: ${donorValue}`}
                />
                <div
                  className="w-3 rounded-t-sm bg-line-strong sm:w-3.5"
                  style={{ height: `${(requestValue / max) * 100}%` }}
                  title={`${group} requests: ${requestValue}`}
                />
              </div>
              <span className="text-[11px] font-medium text-muted">{group}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EmergencyDonut({ emergency, normal }: { emergency: number; normal: number }) {
  const total = emergency + normal;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const filled = total === 0 ? 0 : (emergency / total) * circumference;
  const percent = total === 0 ? 0 : Math.round((emergency / total) * 100);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
      <div className="relative grid size-44 place-items-center">
        <svg
          viewBox="0 0 120 120"
          className="size-44 -rotate-90"
          role="img"
          aria-label={`${emergency} emergency and ${normal} normal requests. ${percent}% emergency.`}
        >
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="var(--color-surface-2)"
            strokeWidth="12"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${circumference}`}
          />
        </svg>
        <div className="absolute text-center">
          <p className="text-3xl font-semibold leading-none tabular-nums">{emergency}</p>
          <p className="mt-1 text-[12px] text-muted">emergency</p>
        </div>
      </div>
      <dl className="space-y-3 text-sm">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-primary" aria-hidden="true" />
          <dt className="text-muted">Emergency</dt>
          <dd className="ml-auto font-semibold tabular-nums">{emergency}</dd>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-surface-2" aria-hidden="true" />
          <dt className="text-muted">Normal</dt>
          <dd className="ml-auto font-semibold tabular-nums">{normal}</dd>
        </div>
        <div className="border-t border-line pt-3">
          <dt className="text-muted">Total</dt>
          <dd className="font-semibold tabular-nums">{total}</dd>
        </div>
      </dl>
    </div>
  );
}

export function LocationBars({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">No location data yet.</p>;
  }
  const total = entries.reduce((sum, [, value]) => sum + value, 0);

  return (
    <ul className="space-y-3">
      {entries.map(([location, count]) => (
        <li key={location}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-ink">{location}</span>
            <span className="shrink-0 font-semibold tabular-nums">{count}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-pill bg-surface-2" aria-hidden="true">
            <div
              className="h-full rounded-pill bg-primary"
              style={{ width: `${total === 0 ? 0 : (count / total) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
