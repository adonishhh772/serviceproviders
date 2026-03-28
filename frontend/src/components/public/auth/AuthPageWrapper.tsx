import { ReactNode } from 'react';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthPageWrapper({ title, subtitle, children }: Props) {
  return (
    <div className="bg-slate-50 py-16">
      <PublicPageContainer className="flex flex-col items-center gap-6 text-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">ServiceHub</p>
          <h1 className="mt-4 text-4xl font-semibold text-slate-900">{title}</h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">{subtitle}</p>
        </div>
        {children}
      </PublicPageContainer>
    </div>
  );
}
