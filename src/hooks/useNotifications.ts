import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { get, put } from '@/lib/api';
import { qk } from '@/lib/queryKeys';
import { useAuth } from '@/hooks/useAuth';
import type { MessageResponse, NotificationsResponse } from '@/types/api';

export function useNotifications() {
  const { status } = useAuth();
  return useQuery({
    queryKey: qk.notifications,
    queryFn: () => get<NotificationsResponse>('/notifications'),
    enabled: status === 'authed',
    staleTime: 0,
    refetchInterval: 45_000,
    refetchIntervalInBackground: false,
  });
}

export function useUnreadCount(): number {
  const query = useNotifications();
  return query.data?.unread_count ?? 0;
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => put<MessageResponse>(`/notifications/${id}/read`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: qk.notifications });
      const previous = queryClient.getQueryData<NotificationsResponse>(qk.notifications);
      if (previous) {
        const target = previous.notifications.find((item) => item.id === id);
        const wasUnread = target ? !target.is_read : false;
        queryClient.setQueryData<NotificationsResponse>(qk.notifications, {
          unread_count: Math.max(0, previous.unread_count - (wasUnread ? 1 : 0)),
          notifications: previous.notifications.map((item) =>
            item.id === id ? { ...item, is_read: true } : item,
          ),
        });
      }
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(qk.notifications, context.previous);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.notifications }),
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => put<MessageResponse>('/notifications/read-all'),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: qk.notifications });
      const previous = queryClient.getQueryData<NotificationsResponse>(qk.notifications);
      if (previous) {
        queryClient.setQueryData<NotificationsResponse>(qk.notifications, {
          unread_count: 0,
          notifications: previous.notifications.map((item) => ({ ...item, is_read: true })),
        });
      }
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(qk.notifications, context.previous);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.notifications }),
  });
}
