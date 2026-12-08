import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDeleteDonorProfile, useDonorMe, useUpdateDonor } from '@/hooks/useDonors';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { BLOOD_GROUPS, GENDERS } from '@/config/constants';
import { donorProfileSchema, type DonorProfileValues } from '@/lib/schemas';
import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/domain/query-error';
import { PageLoading } from '@/components/ui/skeleton';
import { Button, buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Switch } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/modal';
import type { BloodGroup, Gender, UpdateDonorRequest } from '@/types/api';

export default function DonorProfilePage() {
  const { user } = useAuth();
  const donor = useDonorMe();
  const update = useUpdateDonor();
  const remove = useDeleteDonorProfile();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const notADonor = donor.isError && donor.error instanceof ApiError && donor.error.status === 404;
  const data = donor.data;
  const creating = notADonor || !data;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DonorProfileValues>({
    resolver: zodResolver(donorProfileSchema),
    defaultValues: {
      name: data?.name ?? user?.name ?? '',
      phone: data?.phone ?? user?.phone ?? '',
      location: data?.location ?? user?.location ?? '',
      blood_group: data?.blood_group ?? user?.blood_group ?? '',
      age: data?.age ? String(data.age) : '',
      gender: data?.gender ?? '',
      availability: data?.availability ?? true,
    },
  });

  const initializedFor = useRef<number | null>(null);

  useEffect(() => {
    const key = data?.id ?? null;
    if (initializedFor.current === key) return;
    initializedFor.current = key;
    reset({
      name: data?.name ?? user?.name ?? '',
      phone: data?.phone ?? user?.phone ?? '',
      location: data?.location ?? user?.location ?? '',
      blood_group: data?.blood_group ?? user?.blood_group ?? '',
      age: data?.age ? String(data.age) : '',
      gender: data?.gender ?? '',
      availability: data?.availability ?? true,
    });
  }, [data, user, reset]);

  if (donor.isPending) {
    return <PageLoading label="Loading donor profile" />;
  }

  if (donor.isError && !notADonor) {
    return (
      <QueryError
        error={donor.error}
        onRetry={() => void donor.refetch()}
        title="Could not load your donor profile"
      />
    );
  }

  async function onSubmit(values: DonorProfileValues) {
    if (creating && !values.blood_group) {
      setError('blood_group', { message: 'Blood group is required to create a donor profile.' });
      return;
    }
    const body: UpdateDonorRequest = {
      ...(values.name ? { name: values.name } : {}),
      ...(values.phone ? { phone: values.phone } : {}),
      ...(values.location ? { location: values.location } : {}),
      ...(values.blood_group ? { blood_group: values.blood_group as BloodGroup } : {}),
      ...(values.age ? { age: Number(values.age) } : {}),
      ...(values.gender ? { gender: values.gender as Gender } : {}),
      availability: values.availability,
    };
    try {
      const response = await update.mutateAsync(body);
      toast.success(response.message);
      navigate('/donor');
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not save the donor profile.');
      }
    }
  }

  function onDelete() {
    remove.mutate(undefined, {
      onSuccess: (response) => {
        toast.success(response.message);
        setConfirmDelete(false);
        navigate('/donor');
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div className="mx-auto w-full max-w-[860px]">
      <Link to="/donor" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to donor dashboard
      </Link>
      <div className="mt-4">
        <PageHeader
          eyebrow="Donor"
          title={creating ? 'Create donor profile' : 'Donor profile settings'}
          description={
            creating
              ? 'Add a blood group to activate your donor profile. Name, phone, and location update your user account too.'
              : 'Update your details and availability. These changes also update your account name, phone, and location.'
          }
          actions={
            <Link to="/donor" className={buttonClassName({ variant: 'secondary' })}>
              Cancel
            </Link>
          }
        />
      </div>

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="donor-profile-name" error={errors.name?.message}>
              <Input id="donor-profile-name" autoComplete="name" {...register('name')} />
            </Field>
            <Field label="Phone" htmlFor="donor-profile-phone" error={errors.phone?.message}>
              <Input id="donor-profile-phone" type="tel" autoComplete="tel" {...register('phone')} />
            </Field>
            <Field label="Location" htmlFor="donor-profile-location" error={errors.location?.message}>
              <Input id="donor-profile-location" placeholder="Dhanmondi, Dhaka" {...register('location')} />
            </Field>
            <Field
              label="Blood group"
              htmlFor="donor-profile-blood-group"
              error={errors.blood_group?.message}
              hint={creating ? 'Required to create the profile.' : 'Changing this affects future matching.'}
              required={creating}
            >
              <Select
                id="donor-profile-blood-group"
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
            <Field label="Age" htmlFor="donor-profile-age" error={errors.age?.message}>
              <Input id="donor-profile-age" type="number" min={1} max={120} inputMode="numeric" {...register('age')} />
            </Field>
            <Field label="Gender" htmlFor="donor-profile-gender" error={errors.gender?.message}>
              <Select id="donor-profile-gender" {...register('gender')}>
                <option value="">Prefer not to say</option>
                {GENDERS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-input border border-line px-4 py-3">
            <div>
              <p className="text-sm font-medium">Available to donate</p>
              <p className="text-[13px] text-muted">
                Turn this off to stop appearing in donor search and new matches.
              </p>
            </div>
            <Switch
              checked={watch('availability')}
              onCheckedChange={(checked) =>
                setValue('availability', checked, { shouldValidate: true })
              }
              label="Available to donate"
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-muted">
              {creating
                ? 'This creates your donor profile.'
                : 'Changes apply to donor search and matching immediately.'}
            </p>
            <Button type="submit" loading={isSubmitting || update.isPending}>
              {creating ? 'Create donor profile' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Card>

      {!creating ? (
        <Card className="mt-6 border-danger/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Delete donor profile</h2>
              <p className="mt-1 text-sm text-muted">
                Removes your donor profile and stops matching. Your account stays active, and you can
                create a new donor profile later.
              </p>
            </div>
            <Button variant="danger-ghost" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="size-4" aria-hidden="true" />
              Delete profile
            </Button>
          </div>
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={onDelete}
        title="Delete your donor profile?"
        description="You will stop appearing in donor search and matching requests. Your user account and request history stay intact."
        confirmLabel="Delete donor profile"
        loading={remove.isPending}
      />
    </div>
  );
}
