import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import {
  BookingCancelPayload,
  BookingReschedulePayload,
  CustomerBooking,
  CustomerBookingDetail,
} from '@/features/account/types';

export const accountApi = {
  getBookings: () => authenticatedRequest<CustomerBooking[]>('/account/bookings'),
  getBooking: (bookingId: string) => authenticatedRequest<CustomerBookingDetail>(`/account/bookings/${bookingId}`),
  rescheduleBooking: (bookingId: string, payload: BookingReschedulePayload) =>
    authenticatedRequest<CustomerBookingDetail>(`/account/bookings/${bookingId}/reschedule`, {
      method: 'POST',
      body: payload,
    }),
  cancelBooking: (bookingId: string, payload: BookingCancelPayload) =>
    authenticatedRequest<CustomerBookingDetail>(`/account/bookings/${bookingId}/cancel`, {
      method: 'POST',
      body: payload,
    }),
};
