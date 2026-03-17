import { httpRequest } from '@/lib/api/httpClient';
import { useAuthStore } from '@/store/authStore';

type RequestOptions = Parameters<typeof httpRequest>[1];

export function authenticatedRequest<T>(path: string, options?: RequestOptions) {
  const token = useAuthStore.getState().session?.tokens.accessToken;
  return httpRequest<T>(path, { ...options, token });
}
