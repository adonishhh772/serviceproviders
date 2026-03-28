'use client';

import { useQuery } from '@tanstack/react-query';
import { accountApi } from '@/features/account/api/accountApi';
import { useAuthStore } from '@/store/authStore';

export function useCustomerBookings() {
  const status = useAuthStore((state) => state.status);
  const session = useAuthStore((state) => state.session);
  const canFetch = status === 'authenticated' && Boolean(session?.tokens.accessToken);

  return useQuery({
    queryKey: ['account', 'bookings'],
    queryFn: accountApi.getBookings,
    enabled: canFetch,
  });
}
