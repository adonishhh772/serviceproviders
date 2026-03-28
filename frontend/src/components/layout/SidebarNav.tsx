'use client';

import { ComponentType, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Briefcase, Settings, Quote, Shield, Wrench } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { hasAnyPermission } from '@/features/rbac/utils/permissions';
import { Permission } from '@/types/permissions';
import { cn } from '@/lib/utils/cn';

const navItems: {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  permissions?: Permission[];
}[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Services', href: '/console/services', icon: Wrench, permissions: ['services.read', 'services.manage'] },
  { label: 'Providers', href: '/providers', icon: Users, permissions: ['providers.read'] },
  { label: 'Jobs', href: '/jobs', icon: Briefcase, permissions: ['jobs.read_all', 'jobs.read_own'] },
  { label: 'Quotes', href: '/quotes', icon: Quote, permissions: ['quotes.read_all', 'quotes.read_own'] },
  { label: 'RBAC', href: '/rbac', icon: Shield, permissions: ['rbac.manage'] },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const permissions = useAuthStore((state) => state.session?.user.permissions ?? []);
  const user = useAuthStore((state) => state.session?.user);
  const logout = useAuthStore((state) => state.logout);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  return (
    <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white/90 px-4 py-6 md:flex md:h-screen md:sticky md:top-0">
      <div className="mb-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <span className="rounded-lg bg-brand-100 px-2 py-1 text-brand-600">SH</span>
          ServiceHub
        </Link>
      </div>
      <nav className="space-y-1 text-sm font-medium flex-1 overflow-y-auto pr-1">
        {navItems
          .filter((item) => !item.permissions || hasAnyPermission(permissions, item.permissions))
          .map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-slate-600 transition',
                  active && 'bg-slate-100 text-slate-900 shadow-inner',
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
      </nav>
      {user && (
        <div className="mt-auto pt-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm">
            <p className="font-semibold text-slate-900">{user.full_name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setConfirmingLogout(true)}
                className="flex-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-600 shadow-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
      <LogoutDialog
        open={confirmingLogout}
        onCancel={() => setConfirmingLogout(false)}
        onConfirm={() => {
          logout();
          setConfirmingLogout(false);
        }}
      />
    </aside>
  );
}

function LogoutDialog({ open, onCancel, onConfirm }: { open: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-card">
        <p className="text-lg font-semibold text-slate-900">Sign out?</p>
        <p className="mt-1 text-sm text-slate-500">You will need to sign back in to access the console.</p>
        <div className="mt-6 flex justify-end gap-3 text-sm font-semibold">
          <button onClick={onCancel} className="rounded-full border border-slate-200 px-4 py-2 text-slate-600">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-full bg-rose-600 px-4 py-2 text-white">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
