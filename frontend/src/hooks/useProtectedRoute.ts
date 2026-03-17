'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export const useProtectedRoute = () => {
  const session = useAuthStore((state) => state.session);
  const status = useAuthStore((state) => state.status);
  const hydrate = useAuthStore((state) => state.hydrate);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === 'idle') {
      hydrate();
    }
  }, [status, hydrate]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace(`/login?next=${pathname}`);
    }
  }, [status, router, pathname]);

  return {
    session,
    isLoading: status === 'idle' || status === 'loading',
  };
};
