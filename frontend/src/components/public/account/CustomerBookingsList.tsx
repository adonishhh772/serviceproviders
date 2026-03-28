'use client';

import Link from 'next/link';
import { CustomerBooking } from '@/features/account/types';
import { StatusChip } from '@/components/shared/StatusChip';
import { jobStatusMeta } from '@/features/jobs/types';

type Props = {
  bookings: CustomerBooking[];
  isLoading: boolean;
  isError: boolean;
  onRefresh: () => void;
  title?: string;
  description?: string;
  emptyStateMessage?: string;
  maxItems?: number;
  viewAllHref?: string;
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

export function CustomerBookingsList({
  bookings,
  isLoading,
  isError,
  onRefresh,
  title = 'My bookings',
  description = 'When you book services, they appear here with live tracking.',
  emptyStateMessage = 'No bookings yet. Start by exploring services near you.',
  maxItems,
  viewAllHref,
}: Props) {
  const visibleBookings = typeof maxItems === 'number' ? bookings.slice(0, maxItems) : bookings;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        <button
          className="text-sm font-semibold text-brand-600 disabled:opacity-60"
          onClick={() => onRefresh()}
          disabled={isLoading}
        >
          Refresh
        </button>
      </div>
      {isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 text-sm text-rose-700">
          We could not load your bookings. Please try again later.
        </div>
      )}
      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Loading…</div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          {emptyStateMessage}
        </div>
      ) : (
        <ul className="space-y-4">
          {visibleBookings.map((booking) => {
            const statusMeta = jobStatusMeta[booking.status];
            const timingLabel = booking.scheduled_start
              ? `Scheduled ${formatDate(booking.scheduled_start)}`
              : formatDate(booking.created_at);
            return (
              <li key={booking.id}>
                <Link
                  href={`/account/bookings/${booking.id}`}
                  className="block rounded-2xl border border-slate-100 p-4 transition hover:border-brand-200 hover:bg-brand-50/30"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{booking.service_name}</p>
                      <p className="text-xs text-slate-500">
                        {timingLabel} · {booking.postcode}
                      </p>
                    </div>
                    <StatusChip label={statusMeta.label} tone={statusMeta.tone} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {!isLoading && bookings.length > (maxItems ?? bookings.length) && viewAllHref && (
        <div className="flex justify-end">
          <Link href={viewAllHref} className="text-sm font-semibold text-brand-600">
            View all bookings
          </Link>
        </div>
      )}
    </div>
  );
}
