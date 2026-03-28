import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type Props = {
  count?: number;
  onClick?: () => void;
};

export function NotificationBell({ count = 0, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:text-slate-900"
      aria-label="Notifications"
    >
      <Bell className="h-4 w-4" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-semibold text-white">
          {count}
        </span>
      )}
    </button>
  );
}
