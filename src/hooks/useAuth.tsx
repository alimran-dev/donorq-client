import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SERVER_EVENTS } from '@/lib/api';
import { clearToken, getToken, setToken } from '@/lib/auth';
import { ApiError } from '@/lib/errors';
import { qk } from '@/lib/queryKeys';
import { fetchUser } from '@/hooks/useUser';
import type { User } from '@/types/api';

type AuthStatus = 'loading' | 'guest' | 'authed';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  token: string | null;
  startSession: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState<string | null>(() => getToken());

  const userQuery = useQuery({
    queryKey: qk.user,
    queryFn: fetchUser,
    enabled: Boolean(token),
    staleTime: 5 * 60_000,
    retry: (failureCount, error) => {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 401 || status === 404) return false;
      return failureCount < 2;
    },
  });

  useEffect(() => {
    function handleUnauthorized() {
      setTokenState(null);
      queryClient.removeQueries({ queryKey: qk.user });
    }
    window.addEventListener(SERVER_EVENTS.unauthorized, handleUnauthorized);
    return () => window.removeEventListener(SERVER_EVENTS.unauthorized, handleUnauthorized);
  }, [queryClient]);

  useEffect(() => {
    if (!token || !userQuery.error) return;
    const error = userQuery.error as ApiError;
    if (error.status === 401 || error.status === 404) {
      clearToken();
      queryClient.removeQueries({ queryKey: qk.user });
    }
  }, [token, userQuery.error, queryClient]);

  const startSession = useCallback((newToken: string) => {
    setToken(newToken);
    setTokenState(newToken);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    queryClient.clear();
  }, [queryClient]);

  const authError = userQuery.error as ApiError | null;
  const sessionExpired =
    authError !== null && (authError.status === 401 || authError.status === 404);

  const status: AuthStatus = !token
    ? 'guest'
    : userQuery.data
      ? 'authed'
      : sessionExpired
        ? 'guest'
        : 'loading';

  const value = useMemo<AuthContextValue>(
    () => ({
      user: userQuery.data ?? null,
      status,
      token,
      startSession,
      logout,
    }),
    [userQuery.data, status, token, startSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
