const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const relativeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function formatDate(value: string | null | undefined): string {
  if (!value || value === 'Never') return 'Never';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return dateFormatter.format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return dateTimeFormatter.format(date);
}

export function formatRelative(value: string): string {
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return value;
  const diff = then - Date.now();
  const absolute = Math.abs(diff);

  if (absolute < 60_000) return 'just now';

  const minutes = Math.round(diff / 60_000);
  if (Math.abs(minutes) < 60) return relativeFormatter.format(minutes, 'minute');

  const hours = Math.round(diff / 3_600_000);
  if (Math.abs(hours) < 24) return relativeFormatter.format(hours, 'hour');

  const days = Math.round(diff / 86_400_000);
  if (Math.abs(days) < 30) return relativeFormatter.format(days, 'day');

  const months = Math.round(diff / 2_592_000_000);
  if (Math.abs(months) < 12) return relativeFormatter.format(months, 'month');

  return relativeFormatter.format(Math.round(diff / 31_536_000_000), 'year');
}

export function formatLastDonation(value: string | null | undefined): string {
  if (!value || value === 'Never') return 'Never donated';
  return `Last donated ${formatDate(value)}`;
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
