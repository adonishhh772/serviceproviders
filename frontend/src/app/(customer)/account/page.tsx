'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { AccountShell } from '@/components/public/account/AccountShell';
import { useCustomerBookings } from '@/features/account/hooks/useCustomerBookings';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { CustomerBookingsList } from '@/components/public/account/CustomerBookingsList';
import { jobStatusMeta, JobStatusCode } from '@/features/jobs/types';
import { StatusChip } from '@/components/shared/StatusChip';

const dateFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short' });

const isActiveStatus = (status: JobStatusCode) => status !== 'completed' && status !== 'cancelled';

export default function AccountHomePage() {
  const { isLoading: authLoading } = useProtectedRoute({ loginPath: '/login' });
  const { data, isLoading: bookingsLoading, isError, refetch } = useCustomerBookings();
  const bookings = data ?? [];
  const isLoading = authLoading || bookingsLoading;

  const stats = useMemo(() => {
    const total = bookings.length;
    const active = bookings.filter((booking) => isActiveStatus(booking.status)).length;
    const completed = bookings.filter((booking) => booking.status === 'completed').length;
    return [
      { label: 'Total bookings', value: total },
      { label: 'In progress', value: active },
      { label: 'Completed', value: completed },
    ];
  }, [bookings]);

  const nextBooking = useMemo(() => bookings.find((booking) => isActiveStatus(booking.status)), [bookings]);
  const nextBookingMeta = nextBooking ? jobStatusMeta[nextBooking.status] : null;

  return (
    <AccountShell>
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-3xl border border-slate-100 bg-gradient-to-br from-brand-50 to-white p-6 shadow-sm">
          {nextBooking && nextBookingMeta ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Next booking</p>
                <h2 className="text-2xl font-semibold text-slate-900">{nextBooking.service_name}</h2>
                <p className="text-sm text-slate-600">
                  {dateFormatter.format(new Date(nextBooking.created_at))} · {nextBooking.postcode}
                </p>
                <div className="mt-3">
                  <StatusChip label={nextBookingMeta.label} tone={nextBookingMeta.tone} />
                </div>
              </div>
              <Link
                href={`/account/bookings/${nextBooking.id}`}
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Track booking
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">You have no active bookings.</p>
              <p className="text-sm text-slate-600">
                When you request a service, live tracking and provider updates will appear here.
              </p>
              <Link href="/services" className="inline-flex items-center text-sm font-semibold text-brand-600">
                Browse services →
              </Link>
            </div>
          )}
        </section>

        <CustomerBookingsList
          bookings={bookings}
          isLoading={isLoading}
          isError={isError}
          onRefresh={() => {
            void refetch();
          }}
          title="Recent activity"
          description="Latest bookings and updates from your account."
          maxItems={5}
          viewAllHref="/account/bookings"
        />
      </div>
    </AccountShell>
  );
}
