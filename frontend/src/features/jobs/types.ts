import { StatusTone } from '@/types/status';
import { TimelineEvent } from '@/types/timeline';
import { QuoteStatus } from '@/features/quotes/types';

export type JobStatusCode = 'IN_PROGRESS' | 'SCHEDULED' | 'ON_HOLD' | 'COMPLETED' | 'MATCHING';

export const jobStatusMeta: Record<
  JobStatusCode,
  { label: string; tone: StatusTone; description: string }
> = {
  IN_PROGRESS: { label: 'In Progress', tone: 'info', description: 'Team is on site' },
  SCHEDULED: { label: 'Scheduled', tone: 'warning', description: 'Upcoming work' },
  ON_HOLD: { label: 'On Hold', tone: 'danger', description: 'Blocked or waiting' },
  COMPLETED: { label: 'Completed', tone: 'success', description: 'Finished and invoiced' },
  MATCHING: { label: 'Matching', tone: 'default', description: 'Awaiting assignment' },
};

export type JobPriority = 'High' | 'Normal' | 'Low';

export type JobCustomer = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type JobService = {
  name: string;
  category: string;
  notes: string;
  sla: string;
};

export type JobQuoteSummary = {
  id: string;
  amount: string;
  expires: string;
  status: QuoteStatus;
};

export type Job = {
  id: string;
  reference: string;
  status: JobStatusCode;
  priority: JobPriority;
  scheduledFor: string;
  eta: string;
  customer: JobCustomer;
  service: JobService;
  value: string;
  duration: string;
  location: string;
  assignedProvider: {
    id: string;
    name: string;
    rating: string;
  };
  quote?: JobQuoteSummary;
  notes?: string;
  timeline: TimelineEvent[];
};
