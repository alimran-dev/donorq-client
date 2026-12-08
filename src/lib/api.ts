import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '@/config/env';
import { clearToken, getToken } from '@/lib/auth';
import { toApiError } from '@/lib/errors';

export const SERVER_EVENTS = {
  waking: 'server:waking',
  awake: 'server:awake',
  unauthorized: 'auth:unauthorized',
} as const;

let pendingRequests = 0;
let wakeTimer: number | undefined;

function emit(event: string): void {
  window.dispatchEvent(new Event(event));
}

function markStart(): void {
  pendingRequests += 1;
  if (pendingRequests === 1) {
    wakeTimer = window.setTimeout(() => emit(SERVER_EVENTS.waking), 3000);
  }
}

function markEnd(): number {
  pendingRequests = Math.max(0, pendingRequests - 1);
  if (pendingRequests === 0) {
    window.clearTimeout(wakeTimer);
    wakeTimer = undefined;
  }
  return pendingRequests;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
});

api.interceptors.request.use((config) => {
  markStart();
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const remaining = markEnd();
    if (remaining === 0) emit(SERVER_EVENTS.awake);
    return response;
  },
  (error: unknown) => {
    const remaining = markEnd();
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const url = error.config?.url ?? '';
      if (status === 401 && !url.startsWith('/auth/')) {
        clearToken();
        emit(SERVER_EVENTS.unauthorized);
      }
      if (status === 503 || !error.response) {
        emit(SERVER_EVENTS.waking);
      } else if (remaining === 0) {
        emit(SERVER_EVENTS.awake);
      }
    }
    return Promise.reject(toApiError(error));
  },
);

export function cleanParams(params: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
}

export async function get<T>(url: string, params?: object): Promise<T> {
  const response = await api.get<T>(url, {
    params: params ? cleanParams(params) : undefined,
  });
  return response.data;
}

export async function post<T>(url: string, body?: unknown): Promise<T> {
  const response = await api.post<T>(url, body);
  return response.data;
}

export async function put<T>(url: string, body?: unknown): Promise<T> {
  const response = await api.put<T>(url, body);
  return response.data;
}

export async function del<T>(url: string): Promise<T> {
  const response = await api.delete<T>(url);
  return response.data;
}

export async function postForm<T>(url: string, form: URLSearchParams): Promise<T> {
  const response = await api.post<T>(url, form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return response.data;
}
