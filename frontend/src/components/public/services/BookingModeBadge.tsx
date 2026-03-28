import { BookingMode, bookingModeLabels } from '@/data/public/services';
import { cn } from '@/lib/utils/cn';

const styles: Record<BookingMode, string> = {
  instant: 'bg-emerald-50 text-emerald-700',
  guided: 'bg-amber-50 text-amber-700',
  quote: 'bg-slate-100 text-slate-700',
};

type Props = {
  mode: BookingMode;
};

export function BookingModeBadge({ mode }: Props) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold', styles[mode])}>
      {bookingModeLabels[mode]}
    </span>
  );
}
