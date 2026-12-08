import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMarkNotificationRead, useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/cn';
import { formatRelative } from '@/lib/format';

export function NotificationBell() {
  const { status } = useAuth();
  const query = useNotifications();
  const markRead = useMarkNotificationRead();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (status !== 'authed') return null;

  const unread = query.data?.unread_count ?? 0;
  const items = query.data?.notifications.slice(0, 5) ?? [];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        className="relative grid size-11 place-items-center rounded-input text-ink hover:bg-surface-2"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-card border border-line bg-surface shadow-pop">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <span className="text-[12px] text-muted">{unread} unread</span>
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">Nothing yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.is_read) markRead.mutate(item.id);
                      setOpen(false);
                      if (item.request_id) navigate(`/requests/${item.request_id}`);
                    }}
                    className={cn(
                      'block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-surface-2',
                      !item.is_read && 'bg-primary-soft/40',
                    )}
                  >
                    <p className="line-clamp-2 whitespace-pre-line text-ink">{item.message}</p>
                    <p className="mt-1 text-[12px] text-muted">
                      {formatRelative(item.created_at)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-line px-4 py-3 text-center text-sm font-medium text-primary hover:bg-surface-2"
          >
            View all notifications
          </Link>
        </div>
      ) : null}
    </div>
  );
}
