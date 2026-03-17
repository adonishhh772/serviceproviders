import { StatusTone } from '@/types/status';
import { TimelineEvent } from '@/types/timeline';

export type QuoteStatus =
  | 'draft'
  | 'submitted'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'withdrawn';

export const quoteStatusMeta: Record<QuoteStatus, { label: string; tone: StatusTone; description: string }> = {
  draft: { label: 'Draft', tone: 'default', description: 'Not sent to customer' },
  submitted: { label: 'Submitted', tone: 'info', description: 'Awaiting customer decision' },
  accepted: { label: 'Accepted', tone: 'success', description: 'Approved by customer' },
  rejected: { label: 'Rejected', tone: 'danger', description: 'Customer declined' },
  expired: { label: 'Expired', tone: 'danger', description: 'Past due date' },
  withdrawn: { label: 'Withdrawn', tone: 'warning', description: 'Retracted by provider' },
};

export type QuoteRecord = {
  id: string;
  jobId: string;
  status: QuoteStatus;
  amount: string;
  duration: string;
  expiresOn: string;
  createdAt: string;
  customer: {
    name: string;
    location: string;
  };
  service: string;
  provider: {
    id: string;
    name: string;
  };
  notes: string;
  pricingBreakdown: {
    label: string;
    value: string;
  }[];
  timeline: TimelineEvent[];
};

export type QuoteResponse = {
  id: string;
  job_id: string;
  provider_id: string;
  amount: number;
  labour_mode: string | null;
  estimated_duration_minutes: number | null;
  notes: string | null;
  status: QuoteStatus;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type QuoteListParams = {
  page: number;
  pageSize: number;
  statuses?: QuoteStatus[];
  jobId?: string;
};
