import { Permission } from './permissions';

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'PROVIDER';

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type Session = {
  user: User;
  tokens: AuthTokens;
};
