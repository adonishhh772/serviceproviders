import { ReactNode } from 'react';

interface Props {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function ErrorState({ title, description, action }: Props) {
  return (
    <div className="rounded-2xl border border-rose-100 bg-rose-50/70 px-6 py-8 text-center text-rose-700">
      <p className="text-base font-semibold">{title}</p>
      {description && <p className="mt-1 text-sm text-rose-600">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
