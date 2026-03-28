import { cn } from '@/lib/utils/cn';

const roleStyles: Record<string, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-blue-100 text-blue-700',
  PROVIDER: 'bg-emerald-100 text-emerald-700',
};

export function RoleBadge({ role }: { role?: string }) {
  if (!role) {
    return (
      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">Unknown</span>
    );
  }

  return (
    <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', roleStyles[role] ?? 'bg-slate-100 text-slate-700')}>
      {role.replace(/_/g, ' ')}
    </span>
  );
}
