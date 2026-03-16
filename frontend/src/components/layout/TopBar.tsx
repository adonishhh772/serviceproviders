'use client';

import { Search } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { RoleBadge } from '@/components/shared/RoleBadge';

export function TopBar() {
  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-8 py-4 backdrop-blur">
      <div className="flex flex-1 items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-500">
        <Search className="h-4 w-4" />
        <input
          className="w-full bg-transparent outline-none"
          placeholder="Search jobs, providers, customers..."
          aria-label="Search dashboard"
        />
      </div>
      <div className="ml-6 flex items-center gap-4">
        <NotificationBell count={2} />
        {session && (
          <div className="flex items-center gap-3 rounded-full bg-slate-100 px-3 py-1">
            <div className="text-right text-sm">
              <p className="font-semibold text-slate-800">{session.user.name}</p>
              <RoleBadge role={session.user.role} />
            </div>
            <button
              onClick={logout}
              className="text-xs font-semibold text-brand-600 hover:text-brand-500"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
