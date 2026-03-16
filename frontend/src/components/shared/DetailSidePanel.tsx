import { ReactNode } from 'react';
import { SectionCard } from '@/components/shared/SectionCard';
import { cn } from '@/lib/utils/cn';

type PanelAction = {
  label: string;
  tone?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  onClick?: () => void;
};

interface DetailSidePanelProps {
  title: string;
  description?: string;
  actions?: PanelAction[];
  footer?: ReactNode;
  children?: ReactNode;
}

const toneStyles: Record<NonNullable<PanelAction['tone']>, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-500',
  ghost: 'border border-slate-200 text-slate-700 hover:bg-slate-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-500',
};

export function DetailSidePanel({ title, description, actions = [], footer, children }: DetailSidePanelProps) {
  return (
    <SectionCard title={title} description={description} className="h-fit space-y-4">
      {actions.length > 0 && (
        <div className="space-y-2">
          {actions.map((action) => (
            <button
              key={action.label}
              disabled={action.disabled}
              onClick={action.onClick}
              className={cn(
                'w-full rounded-xl px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                toneStyles[action.tone ?? 'ghost'],
              )}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      {children}
      {footer && <div className="rounded-xl bg-slate-50/80 p-3 text-xs text-slate-500">{footer}</div>}
    </SectionCard>
  );
}
