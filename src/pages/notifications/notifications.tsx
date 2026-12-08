import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Droplets,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  useMarkAllRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useNotifications';
import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/domain/query-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CardListSkeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { NotificationType } from '@/types/api';

const icons: Record<NotificationType, typeof Bell> = {
  new_request: Droplets,
  request_accepted: HeartPulse,
  request_completed: CheckCircle2,
  admin_alert: ShieldCheck,
};

const labels: Record<NotificationType, string> = {
  new_request: 'New request',
  request_accepted: 'Request accepted',
  request_completed: 'Donation completed',
  admin_alert: 'Admin alert',
};

export default function NotificationsPage() {
  const query = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllRead();
  const navigate = useNavigate();

  const unread = query.data?.unread_count ?? 0;

  function openNotification(id: number, requestId: number | null, isRead: boolean) {
    if (!isRead) markRead.mutate(id);
    if (requestId) navigate(`/requests/${requestId}`);
  }

  return (
    <div className="mx-auto w-full max-w-[860px]">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="New matching requests, acceptances, and completions. Polled every 45 seconds."
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              markAll.mutate(undefined, {
                onSuccess: (response) => toast.success(response.message),
                onError: (error) => toast.error(error.message),
              })
            }
            disabled={unread === 0}
            loading={markAll.isPending}
          >
            Mark all as read
          </Button>
        }
      />

      {query.isPending ? (
        <CardListSkeleton count={4} />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Could not load notifications" />
      ) : query.data && query.data.notifications.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 text-sm">
            <span className="font-medium">{query.data.notifications.length} notifications</span>
            <span className={unread ? 'font-medium text-primary' : 'text-muted'}>
              {unread} unread
            </span>
          </div>
          <ul className="divide-y divide-line">
            {query.data.notifications.map((notification) => {
              const Icon = icons[notification.type] ?? Bell;
              return (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() =>
                      openNotification(
                        notification.id,
                        notification.request_id,
                        notification.is_read,
                      )
                    }
                    className={cn(
                      'flex w-full items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-2',
                      !notification.is_read && 'bg-primary-soft/40',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 grid size-9 shrink-0 place-items-center rounded-full',
                        notification.is_read
                          ? 'bg-surface-2 text-muted'
                          : 'bg-primary-soft text-primary',
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">
                          {labels[notification.type] ?? notification.type}
                        </span>
                        {!notification.is_read ? (
                          <span className="size-1.5 rounded-pill bg-primary" aria-label="Unread" />
                        ) : null}
                      </span>
                      <span className="mt-1 block whitespace-pre-line text-sm text-ink">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-[12px] text-muted">
                        {formatRelative(notification.created_at)}
                        {notification.request_id ? ' · View request' : ''}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="When a donor accepts your request or a matching request appears, it will show up here."
        />
      )}
    </div>
  );
}
