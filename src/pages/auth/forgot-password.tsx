import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Check, Copy } from 'lucide-react';
import { useForgotPassword } from '@/hooks/useAuthMutations';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { ForgotPasswordResponse } from '@/types/api';

export default function ForgotPasswordPage() {
  const forgot = useForgotPassword();
  const [result, setResult] = useState<ForgotPasswordResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      const response = await forgot.mutateAsync(values);
      setResult(response);
      if (!response.token) {
        toast.info('If this email is registered, a reset token has been generated.');
      }
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not request a reset.');
      }
    }
  }

  async function copyToken() {
    if (!result?.token) return;
    try {
      await navigator.clipboard.writeText(result.token);
      setCopied(true);
      toast.success('Reset token copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy. Select the token manually.');
    }
  }

  return (
    <div className="mx-auto w-full max-w-[460px] px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-primary">Account recovery</p>
      <h1 className="mt-2 font-display text-[40px] leading-[1.05] tracking-tight">
        Reset your password
      </h1>
      <p className="mt-2 text-sm text-muted">
        Enter your account email. This backend has no email service, so the reset token is shown
        here and expires in 15 minutes.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-message' : undefined}
            {...register('email')}
          />
        </Field>
        <Button type="submit" className="w-full" loading={isSubmitting || forgot.isPending}>
          Generate reset token
        </Button>
      </form>

      {result ? (
        <div className="mt-6 rounded-card border border-line bg-surface p-5">
          <p className="text-sm text-ink">{result.message}</p>
          {result.token ? (
            <>
              <p className="mt-4 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                Your reset token
              </p>
              <div className="mt-2 flex items-start gap-2">
                <code className="min-w-0 flex-1 break-all rounded-input border border-line bg-surface-2 px-3 py-2.5 text-[13px] text-ink">
                  {result.token}
                </code>
                <Button variant="secondary" size="sm" onClick={copyToken} aria-label="Copy reset token">
                  {copied ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <p className="mt-2 text-[13px] text-warning">
                Expires in {result.expires_in_minutes ?? 15} minutes. It can be used once.
              </p>
              <Link
                to={`/reset-password?token=${encodeURIComponent(result.token)}`}
                className="mt-4 inline-flex h-11 items-center justify-center rounded-input bg-primary px-5 text-[15px] font-medium text-white hover:bg-primary-strong"
              >
                Continue to reset password
              </Link>
            </>
          ) : null}
        </div>
      ) : null}

      <p className="mt-6 text-sm text-muted">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
