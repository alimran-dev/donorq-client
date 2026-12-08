import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useRegister } from '@/hooks/useAuthMutations';
import { fetchUser } from '@/hooks/useUser';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { qk } from '@/lib/queryKeys';
import { BLOOD_GROUPS, GENDERS } from '@/config/constants';
import { registerSchema, type RegisterValues } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';

export default function RegisterPage() {
  const { status, user, startSession } = useAuth();
  const registerUser = useRegister();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
      phone: '',
      blood_group: '',
      location: '',
      username: '',
      age: '',
      gender: '',
    },
  });

  if (status === 'authed') {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  async function onSubmit(values: RegisterValues) {
    try {
      const response = await registerUser.mutateAsync(values);
      startSession(response.access_token);
      await queryClient.fetchQuery({
        queryKey: qk.user,
        queryFn: fetchUser,
        staleTime: 0,
      });
      toast.success('Account created. Welcome to DonorQ.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not create the account.');
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6 lg:py-14">
      <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-primary">Join DonorQ</p>
      <h1 className="mt-2 font-display text-[40px] leading-[1.05] tracking-tight">
        One account, both sides
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Request blood and — if you add a blood group — become a donor with the same account. You can
        pause availability at any time.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6" noValidate>
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Account</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="name" error={errors.name?.message}>
              <Input id="name" autoComplete="name" placeholder="Rahim Uddin" {...register('name')} />
            </Field>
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
            <Field label="Password" htmlFor="password" error={errors.password?.message} hint="Minimum 4 characters." required>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-message' : undefined}
                {...register('password')}
              />
            </Field>
            <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="01712345678"
                {...register('phone')}
              />
            </Field>
            <Field label="Location" htmlFor="location" error={errors.location?.message}>
              <Input id="location" placeholder="Mirpur, Dhaka" {...register('location')} />
            </Field>
            <Field label="Username" htmlFor="username" error={errors.username?.message} hint="Optional. Defaults to your email.">
              <Input id="username" autoComplete="username" placeholder="rahim" {...register('username')} />
            </Field>
          </div>
        </section>

        <section className="space-y-4 rounded-card border border-line bg-surface p-5">
          <div>
            <h2 className="text-lg font-semibold">Donor profile</h2>
            <p className="mt-1 text-sm text-muted">
              Optional. Add a blood group now and matching requests appear in your dashboard.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Blood group" htmlFor="blood_group" error={errors.blood_group?.message}>
              <Select id="blood_group" {...register('blood_group')}>
                <option value="">Not a donor yet</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Age" htmlFor="age" error={errors.age?.message}>
              <Input id="age" type="number" min={1} max={120} inputMode="numeric" {...register('age')} />
            </Field>
            <Field label="Gender" htmlFor="gender" error={errors.gender?.message}>
              <Select id="gender" {...register('gender')}>
                <option value="">Prefer not to say</option>
                {GENDERS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <Button type="submit" size="lg" loading={isSubmitting || registerUser.isPending}>
            Create account
          </Button>
        </div>
      </form>
    </div>
  );
}
