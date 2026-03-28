'use client';

import { useQuery } from '@tanstack/react-query';
import { accountApi } from '@/features/account/api/accountApi';
import { useAuthStore } from '@/store/authStore';

export function useCustomerBooking(bookingId: string | undefined) {
  const status = useAuthStore((state) => state.status);
  const session = useAuthStore((state) => state.session);
  const canFetch = Boolean(bookingId) && status === 'authenticated' && Boolean(session?.tokens.accessToken);

  return useQuery({
    queryKey: ['account', 'booking', bookingId],
    queryFn: () => accountApi.getBooking(bookingId!),
    enabled: canFetch,
  });
}
