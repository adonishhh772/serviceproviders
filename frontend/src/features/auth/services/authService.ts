import { httpRequest } from '@/lib/api/httpClient';
import { User } from '@/types/auth';

type AuthTokenResponse = {
  access_token: string;
  refresh_token: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  accountRole: 'user' | 'business';
  providerType?: 'company' | 'sole';
  companyName?: string;
  tradeCategory?: string;
  postcode?: string;
};

const mapTokens = (tokens: AuthTokenResponse): AuthTokens => ({
  accessToken: tokens.access_token,
  refreshToken: tokens.refresh_token,
});

export const authService = {
  async login(payload: LoginPayload): Promise<AuthTokens> {
    const tokens = await httpRequest<AuthTokenResponse>('/auth/login', { method: 'POST', body: payload });
    return mapTokens(tokens);
  },
  async requestPasswordReset(email: string): Promise<void> {
    await httpRequest('/auth/forgot-password', { method: 'POST', body: { email } });
  },
  async register(payload: RegisterPayload): Promise<void> {
    await httpRequest('/auth/register', {
      method: 'POST',
      body: {
        full_name: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        password: payload.password,
        account_role: payload.accountRole === 'business' ? 'BUSINESS' : 'USER',
        provider_type:
          payload.accountRole === 'business'
            ? payload.providerType === 'sole'
              ? 'sole_provider'
              : 'company'
            : undefined,
      },
    });
  },
  async refresh(refreshToken: string): Promise<AuthTokens> {
    const tokens = await httpRequest<AuthTokenResponse>('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    });
    return mapTokens(tokens);
  },
  getCurrentUser(accessToken: string): Promise<User> {
    return httpRequest<User>('/auth/me', { token: accessToken });
  },
};
