import { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface Props {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}

export function SectionCard({ title, description, children, className, actions }: Props) {
  return (
    <section className={cn('rounded-2xl border border-slate-100 bg-white p-6 shadow-card', className)}>
      {(title || description || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-semibold text-slate-900">{title}</h2>}
            {description && <p className="text-sm text-slate-500">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
