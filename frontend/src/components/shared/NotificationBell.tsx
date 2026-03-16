import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function NotificationBell({ count = 0 }: { count?: number }) {
  return (
    <button className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm">
      <Bell className="h-4 w-4" />
      {count > 0 && (
        <span
          className={cn(
            'absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 text-[10px] font-semibold text-white',
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
