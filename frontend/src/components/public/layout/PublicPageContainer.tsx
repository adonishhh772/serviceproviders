import { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type Props = {
  children: ReactNode;
  className?: string;
};

export function PublicPageContainer({ children, className }: Props) {
  return (
    <div className={cn('mx-auto w-full max-w-6xl px-6 py-16 lg:px-0', className)}>
      {children}
    </div>
  );
}
