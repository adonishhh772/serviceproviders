import { QuoteRecord, QuoteResponse, quoteStatusMeta } from '@/features/quotes/types';

const currency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const formatDate = (value: string | null) =>
  value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(value)) : '—';

const formatDuration = (minutes: number | null) => {
  if (!minutes) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return `${hours}h`;
};

export const mapQuoteResponse = (payload: QuoteResponse, jobCustomer?: { name: string; location: string }): QuoteRecord => {
  const statusMeta = quoteStatusMeta[payload.status];
  const customer = jobCustomer ?? { name: `Job ${payload.job_id.slice(0, 8)}`, location: '—' };

  return {
    id: payload.id,
    jobId: payload.job_id,
    status: payload.status,
    amount: currency.format(payload.amount),
    duration: formatDuration(payload.estimated_duration_minutes),
    expiresOn: formatDate(payload.expires_at),
    createdAt: formatDateTime(payload.created_at),
    customer,
    service: payload.labour_mode ?? 'Labour + materials',
    provider: {
      id: payload.provider_id,
      name: `Provider ${payload.provider_id.slice(0, 8)}`,
    },
    notes: payload.notes ?? 'No notes provided.',
    pricingBreakdown: [
      { label: 'Labour', value: currency.format(payload.amount) },
      { label: 'Mode', value: payload.labour_mode ?? 'Standard' },
      { label: 'Duration', value: formatDuration(payload.estimated_duration_minutes) },
    ],
    timeline: [
      {
        id: `${payload.id}-created`,
        title: 'Quote created',
        timestamp: formatDateTime(payload.created_at),
        status: 'completed',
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
