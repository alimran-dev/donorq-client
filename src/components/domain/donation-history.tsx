import { Droplets } from 'lucide-react';
import { BloodGroupBadge } from '@/components/domain/badges';
import { formatDate } from '@/lib/format';
import type { DonationHistoryItem } from '@/types/api';

export function DonationHistory({ items }: { items: DonationHistoryItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-input border border-dashed border-line px-4 py-8 text-center">
        <Droplets className="mx-auto size-6 text-line-strong" aria-hidden="true" />
        <p className="mt-2 text-sm text-muted">No donations recorded yet.</p>
      </div>
    );
  }

  return (
    <ol className="space-y-4">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
            <Droplets className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 border-b border-line pb-4 last:border-0 last:pb-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-ink">{formatDate(item.donated_date)}</p>
              <BloodGroupBadge group={item.blood_group} />
              <span className="text-[13px] text-muted">
                {item.bags} {item.bags === 1 ? 'bag' : 'bags'}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">{item.hospital_location}</p>
            {item.note ? <p className="mt-1 text-sm text-muted">{item.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
