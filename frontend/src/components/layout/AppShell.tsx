'use client';

import { ReactNode } from 'react';
import { SidebarNav } from './SidebarNav';
import { TopBar } from './TopBar';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { LoadingState } from '@/components/shared/LoadingState';

export function AppShell({ children }: { children: ReactNode }) {
  const { session, isLoading } = useProtectedRoute();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingState label="Loading dashboard..." />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <SidebarNav />
      <div className="flex flex-1 flex-col">
        <TopBar />
        <main className="flex-1 px-8 py-6">{children}</main>
      </div>
    </div>
  );
}
