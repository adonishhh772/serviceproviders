import { authenticatedRequest } from '@/lib/api/authenticatedRequest';

export type JobMessageChannel = 'provider' | 'support';

export type JobMessage = {
  id: string;
  job_id: string;
  author_role: string;
  author_display_name: string;
  body: string;
  created_at: string;
  is_author: boolean;
  channel: JobMessageChannel;
};

export type JobMessageListResponse = {
  items: JobMessage[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export const jobMessagesApi = {
  list(jobId: string, channel?: JobMessageChannel) {
    const query = channel ? `?${new URLSearchParams({ channel }).toString()}` : '';
    return authenticatedRequest<JobMessageListResponse>(`/jobs/${jobId}/messages${query}`);
  },
  create(jobId: string, body: string, channel: JobMessageChannel = 'provider') {
    return authenticatedRequest<JobMessage>(`/jobs/${jobId}/messages`, {
      method: 'POST',
      body: { body, channel },
    });
  },
};
