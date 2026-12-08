import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  ArrowRight,
  BadgeCheck,
  Droplets,
  HeartPulse,
  MapPin,
  Phone,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBecomeDonor, useDonorMe, useUpdateDonor } from '@/hooks/useDonors';
import { useMatchingRequests } from '@/hooks/useRequests';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { BLOOD_GROUPS, GENDERS } from '@/config/constants';
import { becomeDonorSchema, type BecomeDonorValues } from '@/lib/schemas';
import { PageHeader } from '@/components/layout/page-header';
import { BloodGroupBadge, VerifiedBadge } from '@/components/domain/badges';
import { DonationHistory } from '@/components/domain/donation-history';
import { QueryError } from '@/components/domain/query-error';
import { PageLoading } from '@/components/ui/skeleton';
import { Button, buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Switch } from '@/components/ui/checkbox';
import { StatCard } from '@/components/ui/stat-card';
import { formatLastDonation, pluralize } from '@/lib/format';
import type { BecomeDonorRequest, Gender } from '@/types/api';

export default function DonorHomePage() {
  const { user } = useAuth();
  const donor = useDonorMe();
  const matching = useMatchingRequests(false, Boolean(user?.can_donate));
  const update = useUpdateDonor();
  const becomeDonor = useBecomeDonor();

  const {
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BecomeDonorValues>({
    resolver: zodResolver(becomeDonorSchema),
    defaultValues: {
      blood_group: '',
      location: user?.location ?? '',
      phone: user?.phone ?? '',
      age: '',
      gender: '',
      availability: true,
    },
  });

  async function onBecomeDonor(values: BecomeDonorValues) {
    const body: BecomeDonorRequest = {
      blood_group: values.blood_group as BecomeDonorRequest['blood_group'],
      ...(values.location ? { location: values.location } : {}),
      ...(values.phone ? { phone: values.phone } : {}),
      ...(values.age ? { age: Number(values.age) } : {}),
      ...(values.gender ? { gender: values.gender as Gender } : {}),
      availability: values.availability,
    };
    try {
      const response = await becomeDonor.mutateAsync(body);
      toast.success(response.message);
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not activate the donor profile.');
      }
    }
  }

  if (donor.isPending) {
    return (
      <div className="mx-auto w-full max-w-[1120px]">
        <PageLoading label="Loading donor dashboard" />
      </div>
    );
  }

  const notADonor = donor.isError && donor.error instanceof ApiError && donor.error.status === 404;

  if (notADonor) {
    return (
      <div>
        <PageHeader
          eyebrow="Donor"
          title="Become a donor"
          description="Add your blood group to activate a donor profile. You can pause availability whenever you need to."
        />
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="border-primary-border bg-primary-soft/40 p-6 sm:p-8">
            <span className="grid size-12 place-items-center rounded-full bg-primary text-white">
              <Droplets className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-[32px] leading-tight tracking-tight">
              One profile. A direct line to someone who needs you.
            </h2>
            <p className="mt-3 text-sm text-ink/70">
              Matching requests are filtered by your blood group, exclude your own requests, and can
              be narrowed to your area. Your phone number is shared only when you accept a request.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-ink/80">
              <li className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-primary" aria-hidden="true" />
                Verified badge when the admin verifies you
              </li>
              <li className="flex items-center gap-2">
                <HeartPulse className="size-4 text-primary" aria-hidden="true" />
                Accept or decline requests without pressure
              </li>
              <li className="flex items-center gap-2">
                <Settings className="size-4 text-primary" aria-hidden="true" />
                Pause availability at any time
              </li>
            </ul>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Donor details</h2>
            <p className="mt-1 text-sm text-muted">Only blood group is required.</p>
            <form onSubmit={handleSubmit(onBecomeDonor)} className="mt-4 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Blood group" htmlFor="become-blood-group" error={errors.blood_group?.message} required>
                  <Select
                    id="become-blood-group"
                    aria-invalid={Boolean(errors.blood_group)}
                    {...register('blood_group')}
                  >
                    <option value="">Select</option>
                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Phone" htmlFor="become-phone" error={errors.phone?.message}>
                  <Input id="become-phone" type="tel" {...register('phone')} />
                </Field>
                <Field label="Location" htmlFor="become-location" error={errors.location?.message}>
                  <Input id="become-location" placeholder="Dhanmondi, Dhaka" {...register('location')} />
                </Field>
                <Field label="Age" htmlFor="become-age" error={errors.age?.message}>
                  <Input id="become-age" type="number" min={1} max={120} inputMode="numeric" {...register('age')} />
                </Field>
                <Field label="Gender" htmlFor="become-gender" error={errors.gender?.message}>
                  <Select id="become-gender" {...register('gender')}>
                    <option value="">Prefer not to say</option>
                    {GENDERS.map((gender) => (
                      <option key={gender} value={gender}>
                        {gender}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="flex items-center justify-between gap-3 rounded-input border border-line px-3 py-2.5 sm:self-end">
                  <div>
                    <p className="text-sm font-medium">Available now</p>
                    <p className="text-[12px] text-muted">You can change this later.</p>
                  </div>
                  <Switch
                    checked={watch('availability')}
                    onCheckedChange={(checked) =>
                      setValue('availability', checked, { shouldValidate: true })
                    }
                    label="Available now"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" loading={isSubmitting || becomeDonor.isPending}>
                Activate donor profile
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (donor.isError) {
    return <QueryError error={donor.error} onRetry={() => void donor.refetch()} title="Could not load your donor profile" />;
  }

  const data = donor.data;
  if (!data) return null;

  return (
    <div>
      <PageHeader
        eyebrow="Donor dashboard"
        title={`Thank you, ${data.name.split(' ')[0]}`}
        description="Your donations, availability, and matching requests in one place."
        actions={
          <>
            <Link to="/donor/profile" className={buttonClassName({ variant: 'secondary' })}>
              <Settings className="size-4" aria-hidden="true" />
              Edit profile
            </Link>
            <Link to="/donor/matching" className={buttonClassName()}>
              <HeartPulse className="size-4" aria-hidden="true" />
              Matching requests
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total donations" value={data.total_donations} hint="Completed donations" icon={Droplets} />
        <StatCard label="Bags given" value={data.total_bags_donated} hint="Across all donations" icon={HeartPulse} tone="teal" />
        <StatCard label="Last donation" value={formatLastDonation(data.last_donation_date)} hint="Keep the interval healthy" icon={BadgeCheck} tone="neutral" />
        <StatCard
          label="Matching now"
          value={matching.data?.length ?? '—'}
          hint="Open requests in your group"
          icon={HeartPulse}
          tone="amber"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <BloodGroupBadge group={data.blood_group} />
              <VerifiedBadge verified={data.verified} />
            </div>
            <div className="flex items-center gap-3 rounded-input border border-line px-3 py-2">
              <div>
                <p className="text-sm font-medium">Availability</p>
                <p className="text-[12px] text-muted">
                  {data.availability ? 'Receiving matching requests' : 'Paused'}
                </p>
              </div>
              <Switch
                checked={data.availability}
                disabled={update.isPending}
                label="Donor availability"
                onCheckedChange={(checked) =>
                  update.mutate(
                    { availability: checked },
                    {
                      onSuccess: () =>
                        toast.success(checked ? 'Availability is on.' : 'Availability paused.'),
                      onError: (error) => toast.error(error.message),
                    },
                  )
                }
              />
            </div>
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="mt-0.5 size-4 text-muted" aria-hidden="true" />
              <div>
                <dt className="text-muted">Location</dt>
                <dd className="font-medium text-ink">{data.location}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Phone className="mt-0.5 size-4 text-muted" aria-hidden="true" />
              <div>
                <dt className="text-muted">Phone</dt>
                <dd className="font-medium text-ink">{data.phone}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
            <Link to="/donor/matching" className={buttonClassName({ variant: 'secondary', size: 'sm' })}>
              See matching requests
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/donor/profile" className={buttonClassName({ variant: 'ghost', size: 'sm' })}>
              Update details
            </Link>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold">Recent donation history</h2>
          <p className="mt-1 text-sm text-muted">
            Added automatically when a request you accepted is marked completed.
          </p>
          <div className="mt-4">
            <DonationHistory items={data.recent_history} />
          </div>
        </Card>
      </div>

      {matching.data && matching.data.length > 0 ? (
        <p className="mt-6 text-sm text-muted">
          {matching.data.length} matching {pluralize(matching.data.length, 'request')} waiting.{' '}
          <Link to="/donor/matching" className="font-medium text-primary hover:underline">
            Review them
          </Link>
        </p>
      ) : null}
    </div>
  );
}
