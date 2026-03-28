import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { User } from '@/types/auth';

export type AccountUpdatePayload = {
  full_name?: string;
  phone?: string | null;
  password?: string;
   notification_preferences?: Record<string, boolean>;
};

export const accountApi = {
  updateProfile: (payload: AccountUpdatePayload) =>
    authenticatedRequest<User>('/users/me', {
      method: 'PATCH',
      body: payload,
    }),
};
