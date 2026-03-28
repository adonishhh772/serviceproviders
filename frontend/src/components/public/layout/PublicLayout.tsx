import { ReactNode } from 'react';
import { PublicHeader } from '@/components/public/navigation/PublicHeader';
import { PublicFooter } from '@/components/public/navigation/PublicFooter';

type Props = {
  children: ReactNode;
  isAuthenticated?: boolean;
};

export function PublicLayout({ children, isAuthenticated }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicHeader isAuthenticated={isAuthenticated} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
