import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { buildQueryString } from '@/lib/api/queryString';
import { PaginatedResponse } from '@/types/pagination';
import { QuoteResponse, QuoteStatus } from '@/features/quotes/types';

type QuoteListRequest = {
  page: number;
  pageSize: number;
  statuses?: QuoteStatus[];
  jobId?: string;
};

export const quotesApi = {
  list: ({ page, pageSize, statuses, jobId }: QuoteListRequest) => {
    const query = buildQueryString({
      page,
      page_size: pageSize,
      statuses: statuses && statuses.length > 0 ? statuses : null,
      job_id: jobId ?? null,
    });
    return authenticatedRequest<PaginatedResponse<QuoteResponse>>(`/quotes${query}`);
  },
  get: (quoteId: string) => authenticatedRequest<QuoteResponse>(`/quotes/${quoteId}`),
  update: (quoteId: string, payload: Partial<{ amount: number; estimatedDurationMinutes: number; notes: string }>) =>
    authenticatedRequest<QuoteResponse>(`/quotes/${quoteId}`, {
      method: 'PATCH',
      body: {
        amount: payload.amount,
        estimated_duration_minutes: payload.estimatedDurationMinutes,
        notes: payload.notes,
      },
    }),
  submit: (quoteId: string) =>
    authenticatedRequest<QuoteResponse>(`/quotes/${quoteId}/submit`, { method: 'POST' }),
  withdraw: (quoteId: string) =>
    authenticatedRequest<QuoteResponse>(`/quotes/${quoteId}/withdraw`, { method: 'POST' }),
};
