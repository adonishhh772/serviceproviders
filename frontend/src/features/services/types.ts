import { StatusTone } from '@/types/status';

export type ServiceStatus = 'Active' | 'Inactive';

export const serviceStatusMeta: Record<ServiceStatus, { label: string; tone: StatusTone }> = {
  Active: { label: 'Active', tone: 'success' },
  Inactive: { label: 'Inactive', tone: 'danger' },
};

export type BookingMode = 'instant_book' | 'guided_estimate' | 'quote_required';

export const bookingModeMeta: Record<BookingMode, { label: string }> = {
  instant_book: { label: 'Instant book' },
  guided_estimate: { label: 'Guided estimate' },
  quote_required: { label: 'Quote required' },
};

export type PricingMode = 'fixed' | 'hourly' | 'fixed_plus_overage' | 'quote_based' | 'inspection_fee';

export const pricingModeMeta: Record<PricingMode, { label: string }> = {
  fixed: { label: 'Fixed' },
  hourly: { label: 'Hourly' },
  fixed_plus_overage: { label: 'Fixed + overage' },
  quote_based: { label: 'Quote based' },
  inspection_fee: { label: 'Inspection fee' },
};

export type ServiceCategoryResponse = {
  id: string;
  name: string;
  slug: string;
  summary: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ServiceCategory = {
  id: string;
  name: string;
  slug: string;
  summary: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ServiceCoverageRecord = {
  postcodeOutward: string;
};

export type ServicePricingTierRecord = {
  id: string;
  label: string;
  description: string | null;
  amount: string | null;
  sortOrder: number;
};

export type ServicePricingTierInput = {
  label: string;
  description?: string;
  amount?: string;
  sortOrder: number;
};

export type ServiceCategoryUpsertInput = {
  name: string;
  slug?: string;
  summary?: string;
  isActive: boolean;
};

export type ServiceResponse = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  booking_mode: BookingMode;
  pricing_mode: PricingMode;
  default_duration_minutes: number | null;
  minimum_price: number | null;
  is_emergency_eligible: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ServiceRecord = {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  bookingMode: BookingMode;
  pricingMode: PricingMode;
  defaultDurationMinutes: number | null;
  minimumPrice: number | null;
  isEmergencyEligible: boolean;
  isActive: boolean;
  updatedAt: string;
};

export type ServiceListParams = {
  page: number;
  pageSize: number;
  categoryId?: string;
  bookingMode?: BookingMode;
  isActive?: boolean;
};

export type ServiceUpsertInput = {
  id?: string;
  name: string;
  categoryId: string;
  bookingMode: BookingMode;
  pricingMode: PricingMode;
  defaultDurationMinutes: number | null;
  minimumPrice: number | null;
  isActive: boolean;
  coverageOutwards: string[];
  pricingTiers: ServicePricingTierInput[];
};
