import { JobStatusCode } from '@/features/jobs/types';

export type CustomerBooking = {
  id: string;
  service_name: string;
  status: JobStatusCode;
  created_at: string;
  postcode: string;
  scheduled_start: string | null;
  scheduled_end: string | null;
};

export type CustomerBookingServiceInfo = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  booking_mode: string;
  pricing_mode: string;
  minimum_price: number | null;
};

export type CustomerBookingProvider = {
  id: string;
  display_name: string;
  company_name: string | null;
  phone: string | null;
  base_postcode: string | null;
  is_verified: boolean;
};

export type CustomerBookingTimelineEntry = {
  id: string;
  status: JobStatusCode;
  note: string | null;
  created_at: string;
};

export type CustomerBookingDetail = CustomerBooking & {
  address_line: string;
  city: string | null;
  description: string | null;
  booking_mode: string;
  estimated_duration_minutes: number | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  service: CustomerBookingServiceInfo;
  provider: CustomerBookingProvider | null;
  timeline: CustomerBookingTimelineEntry[];
  provider_messaging_enabled: boolean;
};

export type BookingReschedulePayload = {
  scheduled_start: string;
  scheduled_end?: string | null;
  note?: string | null;
};

export type BookingCancelPayload = {
  reason?: string | null;
};
