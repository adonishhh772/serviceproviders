import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { Role, Permission, RoleAssignmentPayload } from '@/features/rbac/types';
import { User } from '@/types/auth';

export const rbacApi = {
  listRoles: () => authenticatedRequest<Role[]>('/rbac/roles'),
  listPermissions: () => authenticatedRequest<Permission[]>('/rbac/permissions'),
  listUsers: () => authenticatedRequest<User[]>('/users'),
  assignRole: (payload: RoleAssignmentPayload) =>
    authenticatedRequest<void>('/rbac/assign', {
      method: 'POST',
      body: payload,
    }),
};
