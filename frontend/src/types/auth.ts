export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'PROVIDER';

export type User = {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  roles: string[];
  permissions: string[];
  notification_preferences?: Record<string, boolean> | null;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type Session = {
  user: User;
  tokens: AuthTokens;
};
