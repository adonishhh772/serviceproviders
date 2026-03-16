import { Role, Session } from '@/types/auth';
import { permissionsByRole } from '@/lib/permissions/constants';

export const createMockSession = (email: string, role: Role): Session => ({
  token: 'mock-token',
  user: {
    id: 'mock-user',
    name: 'Jordan Lee',
    email,
    role,
    permissions: permissionsByRole[role],
  },
});
