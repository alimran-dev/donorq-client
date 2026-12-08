import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { del, get, post, put } from '@/lib/api';
import { qk } from '@/lib/queryKeys';
import { useAuth } from '@/hooks/useAuth';
import type {
  AcceptRequestResponse,
  BloodRequest,
  CreateBloodRequestRequest,
  CreateBloodRequestResponse,
  MatchingRequest,
  MessageResponse,
  MyRequestsParams,
  OpenBloodRequest,
  OpenRequestsParams,
  RequestsPage,
  UpdateBloodRequestRequest,
} from '@/types/api';

export function useOpenRequests(params: OpenRequestsParams, enabled = true) {
  return useQuery({
    queryKey: qk.requests.open(params),
    queryFn: () => get<RequestsPage<OpenBloodRequest>>('/blood-request/open', params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useMyRequests(params: MyRequestsParams, enabled = true) {
  const { status } = useAuth();
  return useQuery({
    queryKey: qk.requests.my(params),
    queryFn: () => get<RequestsPage<BloodRequest>>('/blood-request/my', params),
    enabled: enabled && status === 'authed',
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useBloodRequest(id: number | undefined) {
  return useQuery({
    queryKey: qk.requests.detail(id ?? 0),
    queryFn: () => get<BloodRequest>(`/blood-request/${id}`),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}

export function useCreateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBloodRequestRequest) =>
      post<CreateBloodRequestResponse>('/blood-request', body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.requests.myAll });
      void queryClient.invalidateQueries({ queryKey: qk.requests.openAll });
      void queryClient.invalidateQueries({ queryKey: qk.notifications });
    },
  });
}

export function useUpdateRequest(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateBloodRequestRequest) =>
      put<MessageResponse>(`/blood-request/${id}`, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(id) });
      void queryClient.invalidateQueries({ queryKey: qk.requests.myAll });
      void queryClient.invalidateQueries({ queryKey: qk.requests.openAll });
    },
  });
}

export function useCompleteRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => put<MessageResponse>(`/blood-request/${id}/complete`),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(id) });
      void queryClient.invalidateQueries({ queryKey: qk.requests.myAll });
      void queryClient.invalidateQueries({ queryKey: qk.requests.openAll });
      void queryClient.invalidateQueries({ queryKey: qk.donor.me });
      void queryClient.invalidateQueries({ queryKey: qk.donors.all });
      void queryClient.invalidateQueries({ queryKey: qk.notifications });
    },
  });
}

export function useCancelRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => del<MessageResponse>(`/blood-request/${id}`),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(id) });
      void queryClient.invalidateQueries({ queryKey: qk.requests.myAll });
      void queryClient.invalidateQueries({ queryKey: qk.requests.openAll });
    },
  });
}

export function useMatchingRequests(filterByLocation: boolean, enabled = true) {
  const { status } = useAuth();
  return useQuery({
    queryKey: qk.donor.matching(filterByLocation),
    queryFn: () =>
      get<MatchingRequest[]>('/donor/matching-requests', {
        filter_by_location: filterByLocation,
      }),
    enabled: enabled && status === 'authed',
    retry: false,
    staleTime: 30_000,
  });
}

export function useAcceptRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => put<AcceptRequestResponse>(`/donor/requests/${id}/accept`),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: ['donor', 'matching'] });
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(id) });
      void queryClient.invalidateQueries({ queryKey: qk.requests.myAll });
      void queryClient.invalidateQueries({ queryKey: qk.notifications });
    },
  });
}

export function useRejectRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => put<MessageResponse>(`/donor/requests/${id}/reject`),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: ['donor', 'matching'] });
      void queryClient.invalidateQueries({ queryKey: qk.requests.detail(id) });
    },
  });
}
