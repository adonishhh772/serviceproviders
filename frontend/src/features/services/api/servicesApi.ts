import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { buildQueryString } from '@/lib/api/queryString';
import { PaginatedResponse } from '@/types/pagination';
import {
  ServiceCategoryResponse,
  ServiceCategoryUpsertInput,
  ServiceCoverageRecord,
  ServicePricingTierInput,
  ServicePricingTierRecord,
  ServiceResponse,
  ServiceUpsertInput,
} from '@/features/services/types';

type ServiceListRequest = {
  page: number;
  pageSize: number;
  categoryId?: string;
  bookingMode?: string;
  isActive?: boolean;
};

type ServiceCoverageResponse = {
  postcode_outward: string;
};

type ServicePricingTierResponse = {
  id: string;
  label: string;
  description: string | null;
  amount: string | null;
  sort_order: number;
};

type ServicePricingTierInputPayload = {
  label: string;
  description: string | null;
  amount: string | null;
  sort_order: number;
};

export const servicesApi = {
  listCategories: () => authenticatedRequest<ServiceCategoryResponse[]>('/service-categories'),
  createCategory: (payload: ServiceCategoryUpsertInput) =>
    authenticatedRequest<ServiceCategoryResponse>('/service-categories', {
      method: 'POST',
      body: {
        name: payload.name,
        slug: payload.slug ?? null,
        summary: payload.summary ?? null,
        is_active: payload.isActive,
      },
    }),
  listServices: ({ page, pageSize, categoryId, bookingMode, isActive }: ServiceListRequest) => {
    const query = buildQueryString({
      page,
      page_size: pageSize,
      category_id: categoryId ?? null,
      booking_mode: bookingMode ?? null,
      is_active: typeof isActive === 'boolean' ? isActive : null,
    });
    return authenticatedRequest<PaginatedResponse<ServiceResponse>>(`/services${query}`);
  },
  createService: (payload: ServiceUpsertInput) =>
    authenticatedRequest<ServiceResponse>('/services', {
      method: 'POST',
      body: {
        category_id: payload.categoryId,
        name: payload.name,
        booking_mode: payload.bookingMode,
        pricing_mode: payload.pricingMode,
        default_duration_minutes: payload.defaultDurationMinutes,
        minimum_price: payload.minimumPrice,
        is_active: payload.isActive,
      },
    }),
  updateService: (serviceId: string, payload: ServiceUpsertInput) =>
    authenticatedRequest<ServiceResponse>(`/services/${serviceId}`, {
      method: 'PATCH',
      body: {
        category_id: payload.categoryId,
        name: payload.name,
        booking_mode: payload.bookingMode,
        pricing_mode: payload.pricingMode,
        default_duration_minutes: payload.defaultDurationMinutes,
        minimum_price: payload.minimumPrice,
        is_active: payload.isActive,
      },
    }),
  getCoverage: (serviceId: string) =>
    authenticatedRequest<ServiceCoverageResponse[]>(`/services/${serviceId}/coverage`),
  replaceCoverage: (serviceId: string, postcodeOutwards: string[]) =>
    authenticatedRequest<ServiceCoverageResponse[]>(`/services/${serviceId}/coverage`, {
      method: 'PUT',
      body: {
        postcode_outwards: postcodeOutwards,
      },
    }),
  getPricingTiers: (serviceId: string) =>
    authenticatedRequest<ServicePricingTierResponse[]>(`/services/${serviceId}/pricing-tiers`),
  replacePricingTiers: (serviceId: string, tiers: ServicePricingTierInput[]) =>
    authenticatedRequest<ServicePricingTierResponse[]>(`/services/${serviceId}/pricing-tiers`, {
      method: 'PUT',
      body: tiers.map((tier) => ({
        label: tier.label,
        description: tier.description ?? null,
        amount: tier.amount ?? null,
        sort_order: tier.sortOrder,
      })),
    }),
  deleteService: (serviceId: string) =>
    authenticatedRequest<void>(`/services/${serviceId}`, {
      method: 'DELETE',
    }),
};
