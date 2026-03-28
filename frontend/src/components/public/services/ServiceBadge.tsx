import { ServiceBadgeType, bookingModeLabels } from '@/data/public/services';
import { cn } from '@/lib/utils/cn';

type Props = {
  type: ServiceBadgeType;
};

const variantStyles: Record<ServiceBadgeType, string> = {
  instant: 'bg-emerald-50 text-emerald-700',
  guided: 'bg-amber-50 text-amber-700',
  quote: 'bg-slate-100 text-slate-700',
  'same-day': 'bg-sky-50 text-sky-700',
  emergency: 'bg-rose-50 text-rose-700',
};

const labelMap: Record<ServiceBadgeType, string> = {
  instant: bookingModeLabels.instant,
  guided: bookingModeLabels.guided,
  quote: bookingModeLabels.quote,
  'same-day': 'Same-day slots',
  emergency: 'Emergency',
};

export function ServiceBadge({ type }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
        variantStyles[type]
      )}
    >
      {labelMap[type]}
    </span>
  );
}
