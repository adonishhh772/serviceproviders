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

type MapOptions = {
  serviceName?: string;
  hideCustomerDetails?: boolean;
};

export const mapJobResponse = (
  payload: JobResponse & { hideCustomerDetails?: boolean },
  serviceName?: string
): JobRecord => {
  const statusMeta = jobStatusMeta[payload.status];
  const location = [payload.address_line, payload.city, payload.postcode].filter(Boolean).join(', ');
  const serviceLabel = serviceName ?? `Service ${payload.service_id.slice(0, 8)}`;

  const scheduledDate = payload.scheduled_start;
  const scheduledLabel = scheduledDate ? formatDate(scheduledDate) : '';

  const statusTimeline = payload.timeline && payload.timeline.length > 0
    ? payload.timeline.map((entry, index) => {
        const meta = jobStatusMeta[entry.status];
        return {
          id: entry.id,
          title: meta.label,
          timestamp: formatDateTime(entry.created_at),
          status: index === payload.timeline!.length - 1 ? 'current' : 'completed',
          description: entry.note ?? meta.description,
        };
      })
    : [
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
      ];

  return {
    id: payload.id,
    reference: payload.description ?? serviceLabel,
    status: payload.status,
    priority: 'Normal',
    scheduledFor: scheduledLabel,
    eta: '—',
    customer: payload.hideCustomerDetails
      ? {
          name: payload.customer_name,
          email: null,
          phone: null,
          address: payload.postcode,
        }
      : {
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
    timeline: statusTimeline,
    providerMessagingEnabled: payload.provider_messaging_enabled,
  };
};
