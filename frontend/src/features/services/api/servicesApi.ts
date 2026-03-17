import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { buildQueryString } from '@/lib/api/queryString';
import { PaginatedResponse } from '@/types/pagination';
import { ServiceCategoryResponse, ServiceResponse, ServiceUpsertInput } from '@/features/services/types';

type ServiceListRequest = {
  page: number;
  pageSize: number;
  categoryId?: string;
  bookingMode?: string;
  isActive?: boolean;
};

export const servicesApi = {
  listCategories: () => authenticatedRequest<ServiceCategoryResponse[]>('/service-categories'),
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
};
