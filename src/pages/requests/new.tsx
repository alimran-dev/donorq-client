import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Droplets } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateRequest } from '@/hooks/useRequests';
import { PageHeader } from '@/components/layout/page-header';
import { RequestForm } from '@/components/domain/request-form';
import { Button, buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { RequestValues } from '@/lib/schemas';
import type { BloodGroup, CreateBloodRequestRequest, CreateBloodRequestResponse, Urgency } from '@/types/api';

export default function NewRequestPage() {
  const create = useCreateRequest();
  const navigate = useNavigate();
  const [created, setCreated] = useState<CreateBloodRequestResponse | null>(null);

  async function onSubmit(values: RequestValues) {
    const body: CreateBloodRequestRequest = {
      patient_name: values.patient_name,
      blood_group: values.blood_group as BloodGroup,
      hospital_name: values.hospital_name,
      hospital_location: values.hospital_location,
      required_date: values.required_date,
      contact_number: values.contact_number,
      required_bags: Number(values.required_bags),
      urgency: values.urgency as Urgency,
      ...(values.title ? { title: values.title } : {}),
      ...(values.additional_info ? { additional_info: values.additional_info } : {}),
    };
    const response = await create.mutateAsync(body);
    setCreated(response);
    toast.success('Blood request submitted.');
  }

  if (created) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6">
        <Card className="p-6 text-center sm:p-10">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-[36px] leading-tight tracking-tight">
            Request submitted
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {created.message} {created.notified_donors_count}{' '}
            {created.notified_donors_count === 1 ? 'donor was' : 'donors were'} notified.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => navigate(`/requests/${created.request_id}`)}>
              View request
            </Button>
            <Link to="/my-requests" className={buttonClassName({ variant: 'secondary' })}>
              My requests
            </Link>
            <Button variant="ghost" onClick={() => setCreated(null)}>
              Create another
            </Button>
          </div>
          <p className="mt-6 text-[13px] text-muted">
            When a donor accepts, you will see their name and phone number on the request page.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[860px] px-4 py-8 sm:px-6 lg:py-10">
      <PageHeader
        eyebrow="Request blood"
        title="Create a blood request"
        description="Share the essentials. Matching donors are notified immediately, and emergencies also alert admins."
        actions={
          <Link to="/my-requests" className={buttonClassName({ variant: 'secondary' })}>
            <Droplets className="size-4" aria-hidden="true" />
            My requests
          </Link>
        }
      />
      <Card className="p-5 sm:p-6">
        <RequestForm
          submitLabel="Submit request"
          pendingLabel="Submitting…"
          pending={create.isPending}
          onSubmit={onSubmit}
        />
      </Card>
    </div>
  );
}
