import { cn } from '@/lib/utils/cn';

const toneMap: Record<string, string> = {
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-rose-100 text-rose-700',
  info: 'bg-blue-100 text-blue-700',
  default: 'bg-slate-100 text-slate-600',
};

interface Props {
  label: string;
  tone?: keyof typeof toneMap;
}

export function StatusChip({ label, tone = 'default' }: Props) {
  return (
    <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', toneMap[tone])}>{label}</span>
  );
}
