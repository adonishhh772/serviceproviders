import { ReactNode } from 'react';
import { PublicLayout } from '@/components/public/layout/PublicLayout';

export default function PublicRouteLayout({ children }: { children: ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}
