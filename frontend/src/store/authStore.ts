'use client';

import { create } from 'zustand';
import { Session, AuthTokens } from '@/types/auth';
import { authService, LoginPayload, RegisterPayload } from '@/features/auth/services/authService';
import { ApiError, isApiUnauthorizedError } from '@/lib/api/httpClient';

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  session: Session | null;
  status: AuthStatus;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const TOKEN_STORAGE_KEY = 'servicehub.auth.tokens';

const readStoredTokens = (): AuthTokens | null => {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    return null;
  }
};

const persistTokens = (tokens: AuthTokens | null) => {
  if (typeof window === 'undefined') return;
  if (!tokens) {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
};

const formatError = (error: unknown) => {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Unable to authenticate. Please try again.';
};

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  status: 'idle',
  error: null,
  hydrate: async () => {
    const { status } = get();
    if (status === 'loading') return;
    const storedTokens = readStoredTokens();
    if (!storedTokens) {
      set({ session: null, status: 'unauthenticated', error: null });
      return;
    }
    set({ status: 'loading', error: null });
    try {
      const user = await authService.getCurrentUser(storedTokens.accessToken);
      set({ session: { user, tokens: storedTokens }, status: 'authenticated', error: null });
    } catch (error) {
      if (isApiUnauthorizedError(error)) {
        try {
          const refreshedTokens = await authService.refresh(storedTokens.refreshToken);
          persistTokens(refreshedTokens);
          const user = await authService.getCurrentUser(refreshedTokens.accessToken);
          set({ session: { user, tokens: refreshedTokens }, status: 'authenticated', error: null });
          return;
        } catch (refreshError) {
          persistTokens(null);
          set({ session: null, status: 'unauthenticated', error: formatError(refreshError) });
          return;
        }
      }
      persistTokens(null);
      set({ session: null, status: 'unauthenticated', error: formatError(error) });
    }
  },
  login: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      const tokens = await authService.login(payload);
      persistTokens(tokens);
      const user = await authService.getCurrentUser(tokens.accessToken);
      set({ session: { user, tokens }, status: 'authenticated', error: null });
    } catch (error) {
      persistTokens(null);
      set({ session: null, status: 'unauthenticated', error: formatError(error) });
      throw error;
    }
  },
  register: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      await authService.register(payload);
      await get().login({ email: payload.email, password: payload.password });
    } catch (error) {
      set({ session: null, status: 'unauthenticated', error: formatError(error) });
      throw error;
    }
  },
  logout: () => {
    persistTokens(null);
    set({ session: null, status: 'unauthenticated', error: null });
  },
}));
