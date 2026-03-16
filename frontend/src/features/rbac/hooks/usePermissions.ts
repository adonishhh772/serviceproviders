'use client';

import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { hasAnyPermission, hasPermission } from '@/features/rbac/utils/permissions';
import { Permission } from '@/types/permissions';

export function usePermissions() {
  const permissions = useAuthStore((state) => state.session?.user.permissions ?? []);

  return useMemo(
    () => ({
      can: (perm: Permission) => hasPermission(permissions, perm),
      canAny: (perms: Permission[]) => hasAnyPermission(permissions, perms),
      permissions,
    }),
    [permissions],
  );
}
