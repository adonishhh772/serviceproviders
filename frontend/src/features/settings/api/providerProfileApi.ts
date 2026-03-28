import { ProviderProfileResponse, ProviderUpdateInput } from '@/features/providers/types';
import { authenticatedRequest } from '@/lib/api/authenticatedRequest';

export const providerProfileApi = {
  getSelf: () => authenticatedRequest<ProviderProfileResponse>('/providers/me'),
  updateSelf: (payload: ProviderUpdateInput) =>
    authenticatedRequest<ProviderProfileResponse>('/providers/me', {
      method: 'PATCH',
      body: payload,
    }),
};
