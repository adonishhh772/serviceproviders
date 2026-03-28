import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { buildQueryString } from '@/lib/api/queryString';
import { PaginatedResponse } from '@/types/pagination';
import { JobResponse, JobStatusCode } from '@/features/jobs/types';

type JobsListRequest = {
  page: number;
  pageSize: number;
  statuses?: JobStatusCode[];
  serviceId?: string;
};

export const jobsApi = {
  list: ({ page, pageSize, statuses, serviceId }: JobsListRequest) => {
    const query = buildQueryString({
      page,
      page_size: pageSize,
      statuses: statuses && statuses.length > 0 ? statuses : null,
      service_id: serviceId ?? null,
    });
    return authenticatedRequest<PaginatedResponse<JobResponse>>(`/jobs${query}`);
  },
  get: (jobId: string) => authenticatedRequest<JobResponse>(`/jobs/${jobId}`),
  assignProvider: (jobId: string, providerId: string) =>
    authenticatedRequest<JobResponse>(`/jobs/${jobId}/assign-provider`, {
      method: 'POST',
      body: { provider_id: providerId },
    }),
  updateStatus: (jobId: string, newStatus: JobStatusCode, note?: string) =>
    authenticatedRequest<JobResponse>(`/jobs/${jobId}/status`, {
      method: 'POST',
      body: { new_status: newStatus, note },
    }),
  handoverMessaging: (jobId: string) =>
    authenticatedRequest<JobResponse>(`/jobs/${jobId}/handover-messaging`, {
      method: 'POST',
    }),
  deleteJob: (jobId: string) =>
    authenticatedRequest<void>(`/jobs/${jobId}`, {
      method: 'DELETE',
    }),
};
