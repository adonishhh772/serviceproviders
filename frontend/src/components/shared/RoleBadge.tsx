import { Role } from '@/types/auth';
import { cn } from '@/lib/utils/cn';

const roleStyles: Record<Role, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-blue-100 text-blue-700',
  PROVIDER: 'bg-emerald-100 text-emerald-700',
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', roleStyles[role])}>
      {role.replace('_', ' ')}
    </span>
  );
}
