import { JobRecord, JobResponse, jobStatusMeta } from '@/features/jobs/types';

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

const formatDuration = (minutes: number | null) => {
  if (!minutes || Number.isNaN(minutes)) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return `${hours}h visit`;
};

export const mapJobResponse = (payload: JobResponse, serviceName?: string): JobRecord => {
  const statusMeta = jobStatusMeta[payload.status];
  const location = [payload.address_line, payload.city, payload.postcode].filter(Boolean).join(', ');
  const serviceLabel = serviceName ?? `Service ${payload.service_id.slice(0, 8)}`;

  return {
    id: payload.id,
    reference: payload.description ?? serviceLabel,
    status: payload.status,
    priority: 'Normal',
    scheduledFor: formatDate(payload.created_at),
    eta: '—',
    customer: {
      name: payload.customer_name,
      email: payload.customer_email,
      phone: payload.customer_phone,
      address: location,
    },
    service: {
      name: serviceLabel,
      category: payload.booking_mode.replace(/_/g, ' '),
      notes: payload.description ?? undefined,
    },
    value: '—',
    duration: formatDuration(payload.estimated_duration_minutes),
    location,
    assignedProvider: {
      id: payload.assigned_provider_id,
      name: payload.assigned_provider_id ? `Provider ${payload.assigned_provider_id.slice(0, 8)}` : 'Unassigned',
      rating: '—',
    },
    notes: payload.description ?? undefined,
    timeline: [
      {
        id: `${payload.id}-created`,
        title: 'Job created',
        timestamp: formatDateTime(payload.created_at),
        status: 'completed',
        description: payload.customer_name,
      },
      {
        id: `${payload.id}-status`,
        title: statusMeta.label,
        timestamp: formatDateTime(payload.updated_at),
        status: 'current',
        description: statusMeta.description,
      },
    ],
  };
};
