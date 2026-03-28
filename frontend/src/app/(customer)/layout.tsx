import { ReactNode } from 'react';
import { PublicLayout } from '@/components/public/layout/PublicLayout';

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return <PublicLayout isAuthenticated>{children}</PublicLayout>;
}
