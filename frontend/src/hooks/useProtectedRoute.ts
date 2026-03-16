'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export const useProtectedRoute = () => {
  const session = useAuthStore((state) => state.session);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!session) {
      router.replace(`/login?next=${pathname}`);
    }
  }, [session, router, pathname]);

  return session;
};
