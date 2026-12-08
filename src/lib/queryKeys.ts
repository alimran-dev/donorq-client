import type {
  AdminRequestFilters,
  AdminUsersParams,
  DonorSearchParams,
  MyRequestsParams,
  OpenRequestsParams,
} from '@/types/api';

export const qk = {
  user: ['user'] as const,

  donors: {
    all: ['donors'] as const,
    search: (params: DonorSearchParams) => ['donors', 'search', params] as const,
    detail: (id: number) => ['donors', 'detail', id] as const,
  },

  donor: {
    me: ['donor', 'me'] as const,
    matching: (filterByLocation: boolean) =>
      ['donor', 'matching', { filterByLocation }] as const,
  },

  requests: {
    all: ['requests'] as const,
    openAll: ['requests', 'open'] as const,
    myAll: ['requests', 'my'] as const,
    open: (params: OpenRequestsParams) => ['requests', 'open', params] as const,
    my: (params: MyRequestsParams) => ['requests', 'my', params] as const,
    detail: (id: number) => ['requests', 'detail', id] as const,
  },

  notifications: ['notifications'] as const,

  admin: {
    dashboard: ['admin', 'dashboard'] as const,
    usersAll: ['admin', 'users'] as const,
    requestsAll: ['admin', 'requests'] as const,
    users: (params: AdminUsersParams) => ['admin', 'users', params] as const,
    requests: (filters: AdminRequestFilters) => ['admin', 'requests', filters] as const,
  },
};
