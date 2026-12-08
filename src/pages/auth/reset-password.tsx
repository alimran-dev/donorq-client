import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useResetPassword, useVerifyResetToken } from '@/hooks/useAuthMutations';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { resetPasswordSchema, type ResetPasswordValues } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const verify = useVerifyResetToken();
  const reset = useResetPassword();

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: params.get('token') ?? '',
      new_password: '',
      confirm_password: '',
    },
  });

  function onVerify() {
    const token = getValues('token');
    if (!token) {
      setError('token', { message: 'Enter the reset token first.' });
      return;
    }
    verify.mutate(
      { token },
      {
        onSuccess: (response) => toast.success(response.message),
        onError: (error) => toast.error(error.message),
      },
    );
  }

  async function onSubmit(values: ResetPasswordValues) {
    try {
      const response = await reset.mutateAsync(values);
      toast.success(response.message);
      navigate('/login', { replace: true });
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not reset the password.');
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-[460px] px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-primary">Account recovery</p>
      <h1 className="mt-2 font-display text-[40px] leading-[1.05] tracking-tight">
        Set a new password
      </h1>
      <p className="mt-2 text-sm text-muted">
        Paste the token from the previous step. Tokens are single-use and expire after 15 minutes.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
        <Field label="Reset token" htmlFor="token" error={errors.token?.message} required>
          <Input
            id="token"
            autoComplete="off"
            aria-invalid={Boolean(errors.token)}
            aria-describedby={errors.token ? 'token-message' : undefined}
            {...register('token')}
          />
        </Field>
        <Button
          variant="secondary"
          onClick={onVerify}
          loading={verify.isPending}
          className="w-full sm:w-auto"
        >
          Check token
        </Button>
        <Field label="New password" htmlFor="new_password" error={errors.new_password?.message} hint="Minimum 4 characters." required>
          <Input
            id="new_password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.new_password)}
            aria-describedby={errors.new_password ? 'new_password-message' : undefined}
            {...register('new_password')}
          />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm_password" error={errors.confirm_password?.message} required>
          <Input
            id="confirm_password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirm_password)}
            aria-describedby={errors.confirm_password ? 'confirm_password-message' : undefined}
            {...register('confirm_password')}
          />
        </Field>

        <Button type="submit" className="w-full" loading={isSubmitting || reset.isPending}>
          Reset password
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Need a new token?{' '}
        <Link to="/forgot-password" className="font-medium text-primary hover:underline">
          Request another
        </Link>
      </p>
    </div>
  );
}
