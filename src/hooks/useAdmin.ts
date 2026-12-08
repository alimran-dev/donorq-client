import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { del, get, put } from '@/lib/api';
import { qk } from '@/lib/queryKeys';
import type {
  AdminDashboardResponse,
  AdminRequest,
  AdminRequestFilters,
  AdminSetStatusRequest,
  AdminUsersParams,
  AdminUsersResponse,
  MessageResponse,
  VerifyDonorResponse,
} from '@/types/api';

export function useAdminDashboard() {
  return useQuery({
    queryKey: qk.admin.dashboard,
    queryFn: () => get<AdminDashboardResponse>('/admin/dashboard'),
    staleTime: 60_000,
  });
}

export function useAdminUsers(params: AdminUsersParams) {
  return useQuery({
    queryKey: qk.admin.users(params),
    queryFn: () => get<AdminUsersResponse>('/admin/users', params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useAdminRequests(filters: AdminRequestFilters) {
  return useQuery({
    queryKey: qk.admin.requests(filters),
    queryFn: () => get<AdminRequest[]>('/admin/requests/all', filters),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: qk.admin.usersAll });
    void queryClient.invalidateQueries({ queryKey: qk.admin.dashboard });
  };
}

export function useToggleUserActive() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: number) =>
      put<MessageResponse>(`/admin/users/${id}/toggle-active`),
    onSuccess: invalidate,
  });
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: number) => del<MessageResponse>(`/admin/users/${id}`),
    onSuccess: invalidate,
  });
}

export function usePromoteAdmin() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: number) => put<MessageResponse>(`/admin/users/${id}/promote-admin`),
    onSuccess: invalidate,
  });
}

export function useDemoteAdmin() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: number) => put<MessageResponse>(`/admin/users/${id}/demote-admin`),
    onSuccess: invalidate,
  });
}

export function useVerifyDonor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      put<VerifyDonorResponse>(`/admin/donors/${id}/verify`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.donors.all });
      void queryClient.invalidateQueries({ queryKey: qk.admin.dashboard });
    },
  });
}

export function useAdminSetStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AdminSetStatusRequest['status'] }) =>
      put<MessageResponse>(`/admin/requests/${id}/status`, { status }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.admin.requestsAll });
      void queryClient.invalidateQueries({ queryKey: qk.admin.dashboard });
      void queryClient.invalidateQueries({ queryKey: qk.requests.openAll });
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(variables.id) });
    },
  });
}

export function useAdminDeleteRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => del<MessageResponse>(`/admin/requests/${id}`),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: qk.admin.requestsAll });
      void queryClient.invalidateQueries({ queryKey: qk.admin.dashboard });
      void queryClient.invalidateQueries({ queryKey: qk.requests.openAll });
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(id) });
    },
  });
}
