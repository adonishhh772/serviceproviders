'use client';

import { ComponentType } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Briefcase, Settings, Quote, Shield } from 'lucide-react';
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
  { label: 'Providers', href: '/providers', icon: Users, permissions: ['providers.read'] },
  { label: 'Jobs', href: '/jobs', icon: Briefcase, permissions: ['jobs.read_all', 'jobs.read_own'] },
  { label: 'Quotes', href: '/quotes', icon: Quote, permissions: ['quotes.read_all', 'quotes.read_own'] },
  { label: 'RBAC', href: '/rbac', icon: Shield, permissions: ['rbac.manage'] },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const permissions = useAuthStore((state) => state.session?.user.permissions ?? []);

  return (
    <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white/90 px-4 py-6 md:flex">
      <div className="mb-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <span className="rounded-lg bg-brand-100 px-2 py-1 text-brand-600">SH</span>
          ServiceHub
        </Link>
      </div>
      <nav className="space-y-1 text-sm font-medium">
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
    </aside>
  );
}
