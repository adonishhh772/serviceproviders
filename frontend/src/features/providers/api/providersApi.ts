import {
  ProviderProfileResponse,
  ProviderServiceAssignmentInput,
  ProviderServiceAssignmentResponse,
  ProviderUpdateInput,
} from '@/features/providers/types';
import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { buildQueryString } from '@/lib/api/queryString';
import { PaginatedResponse } from '@/types/pagination';

type ListParams = {
  page: number;
  pageSize: number;
  onboardingStatus?: string;
  providerType?: string;
  isActive?: boolean;
};

export const providersApi = {
  list: ({ page, pageSize, onboardingStatus, providerType, isActive }: ListParams) => {
    const query = buildQueryString({
      page,
      page_size: pageSize,
      onboarding_status: onboardingStatus ?? null,
      provider_type: providerType ?? null,
      is_active: typeof isActive === 'boolean' ? isActive : null,
    });
    return authenticatedRequest<PaginatedResponse<ProviderProfileResponse>>(`/providers${query}`);
  },
  get: (providerId: string) => authenticatedRequest<ProviderProfileResponse>(`/providers/${providerId}`),
  update: (providerId: string, payload: ProviderUpdateInput) =>
    authenticatedRequest<ProviderProfileResponse>(`/providers/${providerId}`, {
      method: 'PATCH',
      body: payload,
    }),
  approve: (providerId: string) =>
    authenticatedRequest<ProviderProfileResponse>(`/providers/${providerId}/approve`, { method: 'POST' }),
  reject: (providerId: string) =>
    authenticatedRequest<ProviderProfileResponse>(`/providers/${providerId}/reject`, { method: 'POST' }),
  suspend: (providerId: string) =>
    authenticatedRequest<ProviderProfileResponse>(`/providers/${providerId}/suspend`, { method: 'POST' }),
  listServices: (providerId: string) =>
    authenticatedRequest<ProviderServiceAssignmentResponse[]>(`/providers/${providerId}/services`),
  replaceServices: (providerId: string, assignments: ProviderServiceAssignmentInput[]) =>
    authenticatedRequest<ProviderServiceAssignmentResponse[]>(`/providers/${providerId}/services`, {
      method: 'PUT',
      body: {
        assignments: assignments.map((assignment) => ({
          service_id: assignment.serviceId,
          is_active: assignment.isActive,
          status: assignment.status,
          custom_base_price: assignment.customBasePrice,
          service_radius_km: assignment.serviceRadiusKm,
          notes: assignment.notes,
        })),
      },
    }),
};
