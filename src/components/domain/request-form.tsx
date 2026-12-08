import type { DefaultValues } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { LoaderCircle } from 'lucide-react';
import { BLOOD_GROUPS, URGENCIES, URGENCY_LABELS } from '@/config/constants';
import { requestSchema, type RequestValues } from '@/lib/schemas';
import { applyServerFieldErrors } from '@/lib/form';
import { ApiError } from '@/lib/errors';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';

const emptyValues: RequestValues = {
  title: '',
  patient_name: '',
  blood_group: '',
  required_bags: '1',
  hospital_name: '',
  hospital_location: '',
  required_date: '',
  contact_number: '',
  urgency: 'normal',
  additional_info: '',
};

interface RequestFormProps {
  defaultValues?: DefaultValues<RequestValues>;
  submitLabel: string;
  pendingLabel: string;
  pending?: boolean;
  bloodGroupLocked?: boolean;
  onSubmit: (values: RequestValues) => Promise<void>;
}

export function RequestForm({
  defaultValues,
  submitLabel,
  pendingLabel,
  pending,
  bloodGroupLocked,
  onSubmit,
}: RequestFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { ...emptyValues, ...defaultValues },
  });

  async function submit(values: RequestValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) {
        toast.error(error instanceof ApiError ? error.message : 'Could not save the request.');
      }
    }
  }

  const busy = Boolean(pending) || isSubmitting;
  const lockedBloodGroup =
    typeof defaultValues?.blood_group === 'string' ? defaultValues.blood_group : '';

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Request title" htmlFor="title" error={errors.title?.message} hint="Optional. Defaults to “Blood Request”." className="sm:col-span-2">
          <Input id="title" placeholder="B+ blood needed urgently" {...register('title')} />
        </Field>

        <Field label="Patient name" htmlFor="patient_name" error={errors.patient_name?.message} required>
          <Input
            id="patient_name"
            aria-invalid={Boolean(errors.patient_name)}
            aria-describedby={errors.patient_name ? 'patient_name-message' : undefined}
            {...register('patient_name')}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Blood group" htmlFor="blood_group" error={errors.blood_group?.message} required>
            {bloodGroupLocked ? (
              <>
                <div className="flex h-11 items-center gap-2 rounded-input border border-line bg-surface-2 px-3.5 text-[15px] text-ink">
                  <span className="font-medium">{lockedBloodGroup || '—'}</span>
                  <span className="text-[12px] text-muted">cannot be changed</span>
                </div>
                <input type="hidden" {...register('blood_group')} />
              </>
            ) : (
              <Select
                id="blood_group"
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
            )}
          </Field>
          <Field label="Bags needed" htmlFor="required_bags" error={errors.required_bags?.message} required>
            <Input
              id="required_bags"
              type="number"
              min={1}
              max={50}
              inputMode="numeric"
              aria-invalid={Boolean(errors.required_bags)}
              {...register('required_bags')}
            />
          </Field>
        </div>

        <Field label="Hospital name" htmlFor="hospital_name" error={errors.hospital_name?.message} required>
          <Input id="hospital_name" aria-invalid={Boolean(errors.hospital_name)} {...register('hospital_name')} />
        </Field>

        <Field label="Hospital location" htmlFor="hospital_location" error={errors.hospital_location?.message} required>
          <Input
            id="hospital_location"
            placeholder="Area, city"
            aria-invalid={Boolean(errors.hospital_location)}
            {...register('hospital_location')}
          />
        </Field>

        <Field
          label="Required date"
          htmlFor="required_date"
          error={errors.required_date?.message}
          hint="Free text — e.g. 25 Nov 2026 or Immediately."
          required
        >
          <Input
            id="required_date"
            placeholder="Immediately"
            aria-invalid={Boolean(errors.required_date)}
            {...register('required_date')}
          />
        </Field>

        <Field label="Contact number" htmlFor="contact_number" error={errors.contact_number?.message} required>
          <Input
            id="contact_number"
            type="tel"
            placeholder="01811111111"
            aria-invalid={Boolean(errors.contact_number)}
            {...register('contact_number')}
          />
        </Field>

        <Field label="Urgency" htmlFor="urgency" error={errors.urgency?.message}>
          <Select id="urgency" {...register('urgency')}>
            {URGENCIES.map((value) => (
              <option key={value} value={value}>
                {URGENCY_LABELS[value]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Additional information" htmlFor="additional_info" error={errors.additional_info?.message} className="sm:col-span-2">
          <Textarea
            id="additional_info"
            placeholder="Surgery time, ward, or anything a donor should know."
            {...register('additional_info')}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-muted">
          Emergency requests notify every matching donor and all admins.
        </p>
        <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
          {busy ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              {pendingLabel}
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
