import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useServerWake } from '@/hooks/useServerWake';
import { qk } from '@/lib/queryKeys';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Logo } from '@/components/layout/logo';

function FullPageLoading() {
  const waking = useServerWake();
  const queryClient = useQueryClient();

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <Logo />
        <Spinner />
        <p className="text-sm text-muted">
          {waking
            ? 'Waking the server… free hosting can take up to a minute.'
            : 'Loading your session…'}
        </p>
        {waking ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void queryClient.invalidateQueries({ queryKey: qk.user })}
            leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}
          >
            Retry
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoading />;
  if (status !== 'authed') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}

export function RequireAdmin() {
  const { status, user } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (status === 'authed' && !isAdmin) {
      toast.error('Admin access is required for that page.');
    }
  }, [status, isAdmin]);

  if (status === 'loading') return <FullPageLoading />;
  if (status !== 'authed') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
