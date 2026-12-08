import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useBloodRequest, useMyRequests, useUpdateRequest } from '@/hooks/useRequests';
import { PageHeader } from '@/components/layout/page-header';
import { RequestForm } from '@/components/domain/request-form';
import { QueryError } from '@/components/domain/query-error';
import { PageLoading } from '@/components/ui/skeleton';
import { buttonClassName } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { RequestValues } from '@/lib/schemas';
import type { BloodGroup, UpdateBloodRequestRequest, Urgency } from '@/types/api';

export default function EditRequestPage() {
  const { id: idParam } = useParams();
  const id = Number(idParam);
  const navigate = useNavigate();
  const { user, status } = useAuth();
  const query = useBloodRequest(Number.isFinite(id) ? id : undefined);
  const mine = useMyRequests({ search: String(id), page_size: 50 }, status === 'authed');
  const update = useUpdateRequest(Number.isFinite(id) ? id : 0);

  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-12">
        <QueryError error={new Error('Invalid request id.')} title="Request not found" />
      </div>
    );
  }

  if (query.isPending || (status === 'authed' && mine.isPending)) {
    return (
      <div className="mx-auto w-full max-w-[860px] px-4 py-8 sm:px-6">
        <PageLoading label="Loading request" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6">
        <QueryError error={query.error} onRetry={() => void query.refetch()} title="Request not found" />
      </div>
    );
  }

  const request = query.data;
  if (!request) return null;

  const isOwner = Boolean(mine.data?.requests.some((item) => item.id === request.id));
  const isAdmin = user?.role === 'admin';
  const canEdit = (isOwner || isAdmin) && request.status === 'pending';

  async function onSubmit(values: RequestValues) {
    const body: UpdateBloodRequestRequest = {
      title: values.title || undefined,
      patient_name: values.patient_name,
      required_bags: Number(values.required_bags),
      hospital_name: values.hospital_name,
      hospital_location: values.hospital_location,
      required_date: values.required_date,
      contact_number: values.contact_number,
      urgency: values.urgency as Urgency,
      additional_info: values.additional_info || undefined,
    };
    const response = await update.mutateAsync(body);
    toast.success(response.message);
    navigate(`/requests/${request.id}`);
  }

  if (!canEdit) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6">
        <Card className="p-6 text-center sm:p-10">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-warning-soft text-warning">
            <Lock className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold">This request cannot be edited</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {request.status !== 'pending'
              ? `Editing is only available while a request is pending. This one is ${request.status.replaceAll('_', ' ')}.`
              : 'Only the requester or an administrator can edit this request.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to={`/requests/${request.id}`} className={buttonClassName()}>
              View request
            </Link>
            <Link to="/my-requests" className={buttonClassName({ variant: 'secondary' })}>
              My requests
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[860px] px-4 py-8 sm:px-6 lg:py-10">
      <Link to={`/requests/${request.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to request
      </Link>
      <div className="mt-4">
        <PageHeader
          eyebrow={`Request #${request.id}`}
          title="Edit blood request"
          description="Edits are only allowed while the request is pending. The blood group cannot be changed."
        />
      </div>
      <Card className="p-5 sm:p-6">
        <RequestForm
          submitLabel="Save changes"
          pendingLabel="Saving…"
          pending={update.isPending}
          bloodGroupLocked
          defaultValues={{
            title: request.title,
            patient_name: request.patient_name,
            blood_group: request.blood_group,
            required_bags: String(request.required_bags),
            hospital_name: request.hospital_name,
            hospital_location: request.hospital_location,
            required_date: request.required_date,
            contact_number: request.contact_number,
            urgency: request.urgency,
            additional_info: request.additional_info ?? '',
          }}
          onSubmit={onSubmit}
        />
      </Card>
      <p className="mt-3 text-[13px] text-muted">
        Editing a {request.blood_group as BloodGroup} request keeps its blood group fixed.
      </p>
    </div>
  );
}
