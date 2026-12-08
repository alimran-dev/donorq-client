import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLogin } from '@/hooks/useAuthMutations';
import { fetchUser } from '@/hooks/useUser';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { qk } from '@/lib/queryKeys';
import { SHOW_DEMO_ACCOUNTS } from '@/config/env';
import { loginSchema, type LoginValues } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/layout/logo';

const demoAccounts = [
  { label: 'Admin', username: 'admin', password: 'admin123' },
  { label: 'QA donor', username: 'qa.donor@donorq.dev', password: 'Passw0rd123' },
];

export default function LoginPage() {
  const { status, user, startSession } = useAuth();
  const login = useLogin();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  if (status === 'authed') {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  async function onSubmit(values: LoginValues) {
    try {
      const response = await login.mutateAsync(values);
      startSession(response.access_token);
      const profile = await queryClient.fetchQuery({
        queryKey: qk.user,
        queryFn: fetchUser,
        staleTime: 0,
      });
      toast.success(`Welcome back, ${profile.name.split(' ')[0]}.`);
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(from || (profile.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not sign in.');
      }
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-[1120px] gap-12 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-16">
      <div className="mx-auto w-full max-w-[420px]">
        <div className="lg:hidden">
          <Logo />
        </div>
        <p className="mt-8 text-[12px] font-medium uppercase tracking-[0.1em] text-primary lg:mt-0">
          Welcome back
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-[1.05] tracking-tight">
          Sign in to DonorQ
        </h1>
        <p className="mt-2 text-sm text-muted">
          Request blood, track your requests, and manage your donor availability.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
          <Field label="Email or username" htmlFor="username" error={errors.username?.message} required>
            <Input
              id="username"
              autoComplete="username"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'username-message' : undefined}
              {...register('username')}
            />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password?.message} required>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-message' : undefined}
              {...register('password')}
            />
          </Field>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" loading={isSubmitting || login.isPending}>
            Sign in
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-5 text-sm text-muted">
          New to DonorQ?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>

        {SHOW_DEMO_ACCOUNTS ? (
          <div className="mt-7 rounded-card border border-dashed border-line bg-surface p-4">
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
              Demo accounts (development only)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {demoAccounts.map((account) => (
                <Button
                  key={account.username}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setValue('username', account.username, { shouldValidate: true });
                    setValue('password', account.password, { shouldValidate: true });
                  }}
                >
                  Use {account.label}
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="relative hidden min-h-[520px] overflow-hidden rounded-sheet border border-line bg-surface-2 p-10 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 70% 20%, var(--color-primary-soft), transparent 55%)',
          }}
          aria-hidden="true"
        />
        <p className="relative text-[12px] font-medium uppercase tracking-[0.1em] text-muted">
          DonorQ
        </p>
        <blockquote className="relative">
          <p className="font-display text-[44px] leading-[1.08] tracking-tight text-ink">
            “A single drop can change a family’s whole night.”
          </p>
          <footer className="mt-4 text-sm text-muted">Every drop connects.</footer>
        </blockquote>
        <svg
          viewBox="0 0 320 40"
          className="relative w-full text-primary"
          aria-hidden="true"
          fill="none"
        >
          <path
            d="M0 20h96l10-14 12 28 10-20 12 6h180"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.5"
          />
        </svg>
      </div>
    </div>
  );
}
