import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { del, get, post, put } from '@/lib/api';
import { qk } from '@/lib/queryKeys';
import { useAuth } from '@/hooks/useAuth';
import type {
  BecomeDonorRequest,
  BecomeDonorResponse,
  DonorDetail,
  DonorMe,
  DonorSearchParams,
  DonorSearchResponse,
  MessageResponse,
  UpdateDonorRequest,
} from '@/types/api';

function invalidateDonorData(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: qk.user });
  void queryClient.invalidateQueries({ queryKey: qk.donor.me });
  void queryClient.invalidateQueries({ queryKey: qk.donors.all });
}

export function useDonorsSearch(params: DonorSearchParams) {
  return useQuery({
    queryKey: qk.donors.search(params),
    queryFn: () => get<DonorSearchResponse>('/donors/search', params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useDonor(id: number | undefined) {
  return useQuery({
    queryKey: qk.donors.detail(id ?? 0),
    queryFn: () => get<DonorDetail>(`/donors/${id}`),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}

export function useDonorMe(enabled = true) {
  const { status } = useAuth();
  return useQuery({
    queryKey: qk.donor.me,
    queryFn: () => get<DonorMe>('/donor/me'),
    enabled: enabled && status === 'authed',
    retry: false,
    staleTime: 30_000,
  });
}

export function useUpdateDonor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateDonorRequest) => put<MessageResponse>('/donor/me', body),
    onSuccess: () => invalidateDonorData(queryClient),
  });
}

export function useBecomeDonor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: BecomeDonorRequest) =>
      post<BecomeDonorResponse>('/donor/become-donor', body),
    onSuccess: () => invalidateDonorData(queryClient),
  });
}

export function useDeleteDonorProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => del<MessageResponse>('/donor/delete-profile'),
    onSuccess: () => invalidateDonorData(queryClient),
  });
}
