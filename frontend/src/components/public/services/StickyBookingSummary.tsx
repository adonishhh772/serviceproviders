import { BookingMode } from '@/data/public/services';
import { Card } from '@/components/ui/card';
import { BookingModeBadge } from '@/components/public/services/BookingModeBadge';

type Props = {
  priceLabel: string;
  duration?: string | null;
  bookingMode: BookingMode;
  availabilityNote?: string | null;
  onContinue?: () => void;
  isBusy?: boolean;
};

export function StickyBookingSummary({
  priceLabel,
  duration,
  bookingMode,
  availabilityNote,
  onContinue,
  isBusy,
}: Props) {
  return (
    <Card className="sticky top-24 space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <BookingModeBadge mode={bookingMode} />
      </div>
      <div>
        <p className="text-2xl font-semibold text-slate-900">{priceLabel}</p>
        {duration && <p className="text-sm text-slate-500">{duration}</p>}
      </div>
      {availabilityNote && (
        <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">{availabilityNote}</p>
      )}
      <button
        type="button"
        onClick={onContinue}
        disabled={!onContinue || isBusy}
        className="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-brand-500/30 hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isBusy ? 'Processing...' : 'Continue booking'}
      </button>
      <p className="text-xs text-slate-500">No payment taken until your pro confirms the booking.</p>
    </Card>
  );
}
