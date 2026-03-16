'use client';

import { create } from 'zustand';
import { Session, Role } from '@/types/auth';
import { permissionsByRole } from '@/lib/permissions/constants';

interface AuthState {
  session: Session | null;
  login: (payload: { email: string; role: Role }) => void;
  logout: () => void;
}

const defaultUser = {
  id: 'mock-user',
  name: 'Jordan Lee',
};

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  login: ({ email, role }) =>
    set({
      session: {
        token: 'mock-token',
        user: {
          ...defaultUser,
          email,
          role,
          permissions: permissionsByRole[role],
        },
      },
    }),
  logout: () => set({ session: null }),
}));
