import { ReactNode } from 'react';
import { Card } from '@/components/ui/card';

type Props = {
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthFormCard({ children, footer }: Props) {
  return (
    <Card className="w-full max-w-xl space-y-6 p-8 text-left">
      {children}
      {footer && <div className="border-t border-slate-100 pt-4 text-sm text-slate-600">{footer}</div>}
    </Card>
  );
}
