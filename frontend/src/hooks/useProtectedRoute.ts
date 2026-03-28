'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

type Options = {
  loginPath?: string;
};

export const useProtectedRoute = ({ loginPath = '/console/login' }: Options = {}) => {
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
      const nextParam = pathname ? `?next=${pathname}` : '';
      router.replace(`${loginPath}${nextParam}`);
    }
  }, [status, router, pathname, loginPath]);

  return {
    session,
    isLoading: status === 'idle' || status === 'loading',
  };
};
