'use client';

import { AccountShell } from '@/components/public/account/AccountShell';
import { CustomerBookingsList } from '@/components/public/account/CustomerBookingsList';
import { useCustomerBookings } from '@/features/account/hooks/useCustomerBookings';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';

export default function CustomerBookingsPage() {
  const { isLoading: authLoading } = useProtectedRoute({ loginPath: '/login' });
  const { data, isLoading: bookingsLoading, isError, refetch } = useCustomerBookings();
  const bookings = data ?? [];
  const isLoading = authLoading || bookingsLoading;

  return (
    <AccountShell>
      <CustomerBookingsList
        bookings={bookings}
        isLoading={isLoading}
        isError={isError}
        onRefresh={() => {
          void refetch();
        }}
        title="My bookings"
        description="Browse every service request you have placed with ServiceHub."
        emptyStateMessage="No bookings found. Once you book a service, it will appear here."
      />
    </AccountShell>
  );
}
