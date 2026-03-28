import { ServiceCategory, ServiceCategoryResponse, ServiceRecord, ServiceResponse } from '@/features/services/types';

export const mapServiceCategory = (payload: ServiceCategoryResponse): ServiceCategory => ({
  id: payload.id,
  name: payload.name,
  slug: payload.slug,
  summary: payload.summary,
  isActive: payload.is_active,
  createdAt: payload.created_at,
  updatedAt: payload.updated_at,
});

export const mapServiceRecord = (payload: ServiceResponse, categoryName: string): ServiceRecord => ({
  id: payload.id,
  name: payload.name,
  categoryId: payload.category_id,
  categoryName,
  bookingMode: payload.booking_mode,
  pricingMode: payload.pricing_mode,
  defaultDurationMinutes: payload.default_duration_minutes,
  minimumPrice: payload.minimum_price,
  isEmergencyEligible: payload.is_emergency_eligible,
  isActive: payload.is_active,
  updatedAt: payload.updated_at,
});
