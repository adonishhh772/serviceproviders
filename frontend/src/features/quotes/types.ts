import { StatusTone } from '@/types/status';
import { TimelineEvent } from '@/types/timeline';

export type QuoteStatus = 'SUBMITTED' | 'APPROVED' | 'AWAITING' | 'EXPIRED' | 'DRAFT';

export const quoteStatusMeta: Record<
  QuoteStatus,
  { label: string; tone: StatusTone; description: string }
> = {
  SUBMITTED: { label: 'Submitted', tone: 'info', description: 'Customer reviewing' },
  APPROVED: { label: 'Approved', tone: 'success', description: 'Customer accepted' },
  AWAITING: { label: 'Awaiting Reply', tone: 'warning', description: 'Pending customer response' },
  EXPIRED: { label: 'Expired', tone: 'danger', description: 'Quote expired' },
  DRAFT: { label: 'Draft', tone: 'default', description: 'Not sent' },
};

export type Quote = {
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
