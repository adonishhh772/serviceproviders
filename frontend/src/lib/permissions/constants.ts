import { Permission } from '@/types/permissions';
import { Role } from '@/types/auth';

export const allPermissions: Permission[] = [
  'dashboard.read_admin',
  'dashboard.read_provider',
  'providers.read',
  'providers.write',
  'providers.approve',
  'services.read',
  'services.manage',
  'jobs.read_all',
  'jobs.read_own',
  'jobs.assign',
  'jobs.update_status',
  'quotes.read_all',
  'quotes.read_own',
  'quotes.create',
  'quotes.update_own',
  'rbac.manage',
];

export const permissionsByRole: Record<Role, Permission[]> = {
  SUPER_ADMIN: allPermissions,
  ADMIN: [
    'dashboard.read_admin',
    'providers.read',
    'providers.write',
    'providers.approve',
    'services.read',
    'services.manage',
    'jobs.read_all',
    'jobs.assign',
    'jobs.update_status',
    'quotes.read_all',
    'quotes.update_own',
    'rbac.manage',
  ],
  PROVIDER: [
    'dashboard.read_provider',
    'jobs.read_own',
    'jobs.update_status',
    'quotes.read_own',
    'quotes.create',
    'quotes.update_own',
  ],
};
