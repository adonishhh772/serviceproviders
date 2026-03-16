import { Permission } from './permissions';

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'PROVIDER';

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
};

export type Session = {
  user: User;
  token: string;
};
