import { Permission } from '@/types/permissions';

export const hasPermission = (permissions: Permission[] = [], target: Permission) =>
  permissions.includes(target);

export const hasAnyPermission = (permissions: Permission[] = [], targets: Permission[] = []) =>
  targets.some((target) => permissions.includes(target));
