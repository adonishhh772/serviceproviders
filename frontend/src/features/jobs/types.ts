import { StatusTone } from '@/types/status';
import { TimelineEvent } from '@/types/timeline';

export type JobStatusCode =
  | 'request_received'
  | 'matching'
  | 'quote_pending'
  | 'quote_submitted'
  | 'quote_accepted'
  | 'provider_assigned'
  | 'on_the_way'
  | 'arrived'
  | 'job_started'
  | 'paused'
  | 'completed'
  | 'cancelled';

export const jobStatusMeta: Record<JobStatusCode, { label: string; tone: StatusTone; description: string }> = {
  request_received: { label: 'Request received', tone: 'default', description: 'New job logged' },
  matching: { label: 'Matching', tone: 'default', description: 'Finding an available provider' },
  quote_pending: { label: 'Quote pending', tone: 'warning', description: 'Waiting for estimate' },
  quote_submitted: { label: 'Quote submitted', tone: 'info', description: 'Quote sent to customer' },
  quote_accepted: { label: 'Quote accepted', tone: 'success', description: 'Customer approved' },
  provider_assigned: { label: 'Provider assigned', tone: 'info', description: 'Provider confirmed' },
  on_the_way: { label: 'On the way', tone: 'info', description: 'Provider travelling' },
  arrived: { label: 'Arrived', tone: 'info', description: 'Provider on site' },
  job_started: { label: 'Job started', tone: 'info', description: 'Work underway' },
  paused: { label: 'Paused', tone: 'warning', description: 'Work paused' },
  completed: { label: 'Completed', tone: 'success', description: 'Job finished' },
  cancelled: { label: 'Cancelled', tone: 'danger', description: 'Job cancelled' },
};

export type JobPriority = 'High' | 'Normal' | 'Low';

export type JobCustomer = {
  name: string;
  email: string | null;
  phone: string | null;
  address: string;
};

export type JobServiceInfo = {
  name: string;
  category: string;
  notes?: string;
  sla?: string;
};

export type JobTimelineEvent = TimelineEvent;

export type JobRecord = {
  id: string;
  reference: string;
  status: JobStatusCode;
  priority: JobPriority;
  scheduledFor: string;
  eta: string;
  customer: JobCustomer;
  service: JobServiceInfo;
  value: string;
  duration: string;
  location: string;
  assignedProvider: {
    id: string | null;
    name: string;
    rating: string;
  };
  notes?: string;
  timeline: JobTimelineEvent[];
  providerMessagingEnabled: boolean;
};

export type JobResponse = {
  id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  postcode: string;
  address_line: string;
  city: string | null;
  service_id: string;
  description: string | null;
  booking_mode: string;
  status: JobStatusCode;
  assigned_provider_id: string | null;
  estimated_duration_minutes: number | null;
  scheduled_start: string | null;
  scheduled_end: string | null;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
  provider_messaging_enabled: boolean;
  timeline?: JobTimelineResponse[];
};

export type JobTimelineResponse = {
  id: string;
  status: JobStatusCode;
  note: string | null;
  created_at: string;
};

export type JobListParams = {
  page: number;
  pageSize: number;
  statuses?: JobStatusCode[];
  serviceId?: string;
};
