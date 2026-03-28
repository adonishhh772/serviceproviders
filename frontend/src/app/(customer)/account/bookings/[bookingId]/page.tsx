'use client';

import Link from 'next/link';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMutation, useQueryClient, useIsFetching } from '@tanstack/react-query';
import { AccountShell } from '@/components/public/account/AccountShell';
import { StatusChip } from '@/components/shared/StatusChip';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { useCustomerBooking } from '@/features/account/hooks/useCustomerBooking';
import { jobStatusMeta, JobStatusCode } from '@/features/jobs/types';
import { accountApi } from '@/features/account/api/accountApi';
import {
  BookingCancelPayload,
  BookingReschedulePayload,
  CustomerBookingDetail,
} from '@/features/account/types';
import { ApiError } from '@/lib/api/httpClient';
import { useJobMessages } from '@/features/jobs/hooks/useJobMessages';
import type { JobMessage, JobMessageChannel } from '@/features/jobs/api/jobMessagesApi';
import { cn } from '@/lib/utils/cn';

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short' });
const currencyFormatter = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const humanize = (value: string) => value.replace(/_/g, ' ');

const formatDuration = (minutes: number | null) => {
  if (!minutes) return 'TBC';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours && mins) {
    return `${hours}h ${mins}m`;
  }
  if (hours) return `${hours}h`;
  return `${mins}m`;
};

const toDatetimeLocalValue = (value: string) => {
  const date = new Date(value);
  const tzOffset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - tzOffset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
};

export default function BookingDetailsPage() {
  const params = useParams<{ bookingId?: string }>();
  const bookingId = params?.bookingId;
  const { isLoading: authLoading } = useProtectedRoute({ loginPath: '/login' });
  const { data, isLoading, isError, refetch } = useCustomerBooking(bookingId);
  const loading = authLoading || isLoading;

  return (
    <AccountShell>
      {loading ? (
        <div className="rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Loading…</div>
      ) : isError || !data ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6">
            <p className="text-base font-semibold text-rose-700">We couldn’t load this booking.</p>
            <p className="text-sm text-rose-600">
              It may have been removed or you may not have access. Try refreshing the page.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => refetch()}
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Retry
              </button>
              <Link
                href="/account/bookings"
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Back to bookings
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <BookingDetailContent booking={data} />
      )}
    </AccountShell>
  );
}

function BookingDetailContent({ booking }: { booking: CustomerBookingDetail }) {
  const statusMeta = jobStatusMeta[booking.status];
  const bookingRef = `#${booking.id.split('-')[0].toUpperCase()}`;
  const createdAt = dateTimeFormatter.format(new Date(booking.created_at));
  const scheduledAt = booking.scheduled_start ? dateTimeFormatter.format(new Date(booking.scheduled_start)) : null;
  const supportEmail = 'support@servicehub.uk';
  const supportPhoneDisplay = '0800 111 222';
  const supportPhoneValue = '+44800111222';
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [conversationOpen, setConversationOpen] = useState(false);
  const [rescheduleForm, setRescheduleForm] = useState({ datetime: '', notes: '' });
  const [rescheduleFormError, setRescheduleFormError] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [messageInputs, setMessageInputs] = useState<Record<JobMessageChannel, string>>({
    provider: '',
    support: '',
  });
  const providerMessagingEnabled = booking.provider_messaging_enabled;
  const queryClient = useQueryClient();
  const {
    messages: jobMessages,
    isLoading: isLoadingMessages,
    sendMessage,
    isSending: isSendingMessage,
  } = useJobMessages(booking.id);
  const isBookingRefreshing = useIsFetching({ queryKey: ['account', 'booking', booking.id] }) > 0;

  useEffect(() => {
    const hasOverlay = rescheduleOpen || cancelOpen || conversationOpen;
    document.body.style.overflow = hasOverlay ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [rescheduleOpen, cancelOpen, conversationOpen]);

  const canModifyBooking = useMemo(
    () => !['completed', 'cancelled'].includes(booking.status),
    [booking.status]
  );

  const bookingSummaryLines = [
    `Booking reference: ${bookingRef}`,
    `Service: ${booking.service.name}`,
    `Postcode: ${booking.postcode}`,
    `Current status: ${statusMeta.label}`,
  ];
  if (scheduledAt) {
    bookingSummaryLines.push(`Scheduled for: ${scheduledAt}`);
  }
  const bookingSummary = bookingSummaryLines.join('\n');

  const timelineItems = useMemo(() => {
    return [...booking.timeline].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  }, [booking]);

  const createMailtoLink = (subject: string, bodyIntro: string, footer?: string) => {
    const lines = [`Hi ServiceHub team,`, bodyIntro, '', bookingSummary];
    if (footer) {
      lines.push('', footer);
    }
    const params = new URLSearchParams();
    params.set('subject', subject);
    params.set('body', lines.join('\n'));
    return `mailto:${supportEmail}?${params.toString().replace(/\+/g, '%20')}`;
  };

  const messageHref = createMailtoLink(
    `Question about ${bookingRef}`,
    'I have a quick question about this booking:'
  );
  const providerPhone = booking.provider?.phone?.replace(/[^+\d]/g, '') ?? null;
  const callHref = `tel:${providerPhone ?? supportPhoneValue}`;
  const callLabel = providerPhone ? 'Call provider' : 'Call support';
  const callNumberDisplay = booking.provider?.phone ?? supportPhoneDisplay;
  const canContactProvider = booking.status !== 'cancelled';

  const openRescheduleModal = () => {
    setRescheduleForm({
      datetime: booking.scheduled_start ? toDatetimeLocalValue(booking.scheduled_start) : '',
      notes: '',
    });
    setRescheduleFormError(null);
    setFeedback(null);
    setRescheduleOpen(true);
  };

  const openCancelModal = () => {
    setCancelReason('');
    setFeedback(null);
    setCancelOpen(true);
  };

  const rescheduleMutation = useMutation({
    mutationFn: (payload: BookingReschedulePayload) => accountApi.rescheduleBooking(booking.id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['account', 'booking', booking.id], updated);
      queryClient.invalidateQueries({ queryKey: ['account', 'bookings'] });
      setFeedback({
        type: 'success',
        message: 'Reschedule request sent. We will confirm the new time shortly.',
      });
      setRescheduleOpen(false);
      setRescheduleFormError(null);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError ? error.message : 'We could not submit your reschedule request.';
      setFeedback({ type: 'error', message });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (payload: BookingCancelPayload) => accountApi.cancelBooking(booking.id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['account', 'booking', booking.id], updated);
      queryClient.invalidateQueries({ queryKey: ['account', 'bookings'] });
      setFeedback({ type: 'success', message: 'Booking cancelled. A confirmation email is on its way.' });
      setCancelOpen(false);
      setCancelReason('');
    },
    onError: (error: unknown) => {
      const message = error instanceof ApiError ? error.message : 'We could not cancel this booking.';
      setFeedback({ type: 'error', message });
    },
  });

  const handleRescheduleSubmit = () => {
    if (!rescheduleForm.datetime) {
      setRescheduleFormError('Select a new date and time.');
      return;
    }
    const nextStart = new Date(rescheduleForm.datetime);
    if (Number.isNaN(nextStart.getTime())) {
      setRescheduleFormError('Select a valid date and time.');
      return;
    }
    const estimatedMinutes = booking.estimated_duration_minutes ?? 0;
    const nextEnd = estimatedMinutes
      ? new Date(nextStart.getTime() + estimatedMinutes * 60 * 1000)
      : undefined;
    rescheduleMutation.mutate({
      scheduled_start: nextStart.toISOString(),
      scheduled_end: nextEnd?.toISOString(),
      note: rescheduleForm.notes ? rescheduleForm.notes : undefined,
    });
  };

  const handleCancelSubmit = () => {
    cancelMutation.mutate({ reason: cancelReason || undefined });
  };

  const handleMessageSend = (channel: JobMessageChannel) => {
    if (channel === 'provider' && !providerMessagingEnabled) return;
    const text = messageInputs[channel].trim();
    if (!text || !booking.id) return;
    sendMessage(text, channel);
    setMessageInputs((prev) => ({ ...prev, [channel]: '' }));
  };

  const handleMessageInputChange = (channel: JobMessageChannel, value: string) => {
    setMessageInputs((prev) => ({ ...prev, [channel]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Tracking</p>
          <h1 className="text-3xl font-semibold text-slate-900">{booking.service_name}</h1>
          <p className="text-sm text-slate-500">
            {bookingRef} · {createdAt} · {booking.postcode}
          </p>
          {scheduledAt && <p className="text-xs text-slate-500">Scheduled for {scheduledAt}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip label={statusMeta.label} tone={statusMeta.tone} />
          <Link href="/account/bookings" className="text-sm font-semibold text-brand-600">
            Back to bookings
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Service status</p>
                <p className="text-xs text-slate-500">{statusMeta.description}</p>
              </div>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {humanize(booking.booking_mode)}
              </span>
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 text-sm text-slate-600">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Service</dt>
                <dd className="font-semibold text-slate-900">{booking.service.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Estimated duration</dt>
                <dd>{formatDuration(booking.estimated_duration_minutes)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Location</dt>
                <dd>
                  {booking.address_line}
                  {booking.city ? `, ${booking.city}` : ''} · {booking.postcode}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Contact</dt>
                <dd>{booking.customer_email ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Scheduled for</dt>
                <dd>{scheduledAt ?? 'Awaiting confirmation'}</dd>
              </div>
            </dl>
            {booking.description && (
              <p className="mt-4 rounded-2xl bg-slate-50/80 p-4 text-sm text-slate-600">{booking.description}</p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Booking timeline</p>
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <span
                  className={cn(
                    'inline-flex h-2 w-2 rounded-full bg-emerald-500 transition',
                    isBookingRefreshing && 'animate-pulse bg-brand-500',
                  )}
                  aria-hidden
                />
                Live updates
              </span>
            </div>
            <ol className="mt-4 space-y-4">
              {timelineItems.length === 0 ? (
                <li className="text-sm text-slate-500">No updates yet. Check back soon.</li>
              ) : (
                timelineItems.map((event) => {
                  const meta = jobStatusMeta[event.status as JobStatusCode] ?? {
                    label: 'Update',
                    description: '',
                    tone: 'info',
                  };
                  const note = event.note?.toLowerCase() ?? '';
                  const title = note.includes('resched')
                    ? 'Rescheduled'
                    : note.includes('schedule')
                      ? 'Schedule updated'
                      : meta.label;
                  return (
                    <li key={event.id} className="flex gap-3">
                      <div className="mt-1 h-2 w-2 rounded-full bg-brand-500" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{title}</p>
                        <p className="text-xs text-slate-500">{dateTimeFormatter.format(new Date(event.created_at))}</p>
                        {event.note && <p className="text-sm text-slate-600">{event.note}</p>}
                      </div>
                    </li>
                  );
                })
              )}
            </ol>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-100 p-5">
            <p className="text-sm font-semibold text-slate-900">Your service provider</p>
            {booking.provider ? (
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p className="text-base font-semibold text-slate-900">{booking.provider.display_name}</p>
              {booking.provider.company_name && <p>{booking.provider.company_name}</p>}
              <p className="font-semibold text-slate-900">Phone:</p>
              <p>{booking.provider.phone ?? supportPhoneDisplay}</p>
              <p>{booking.provider.base_postcode ?? 'Service radius confirmed separately'}</p>
            </div>
          ) : (
              <p className="mt-3 text-sm text-slate-500">
                We’ll share provider details as soon as someone is assigned to your booking. In the meantime, our
                concierge team can help with any updates.
              </p>
            )}
            <div className="mt-4 flex gap-3">
              <a
                href={canContactProvider ? callHref : '#'}
                onClick={(event) => {
                  if (!canContactProvider) event.preventDefault();
                }}
                aria-disabled={!canContactProvider}
                className={`flex-1 rounded-xl border border-slate-200 px-3 py-2 text-left text-sm font-semibold ${
                  canContactProvider
                    ? 'text-slate-700 hover:bg-slate-50'
                    : 'cursor-not-allowed text-slate-400 opacity-70'
                }`}
              >
                <span className="block">{callLabel}</span>
                <span className="text-xs font-normal text-slate-500">{callNumberDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => setConversationOpen(true)}
                disabled={!canContactProvider}
                className={`flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold text-white ${
                  canContactProvider
                    ? 'bg-brand-600 hover:bg-brand-500'
                    : 'cursor-not-allowed bg-slate-300'
                }`}
              >
                Message
              </button>
            </div>
            {!providerPhone && (
              <p className="mt-2 text-xs text-slate-500">No provider number yet? We’ll connect you to the support team.</p>
            )}
          </div>
          <div className="rounded-2xl border border-slate-100 p-5 space-y-3">
            <p className="text-sm font-semibold text-slate-900">Booking summary</p>
            <dl className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between">
                <dt>Service</dt>
                <dd className="font-semibold text-slate-900">{booking.service.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Category</dt>
                <dd>{booking.service.category ?? 'General'}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Pricing mode</dt>
                <dd className="capitalize">{humanize(booking.service.pricing_mode)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Estimated service fee</dt>
                <dd>
                  {booking.service.minimum_price !== null
                    ? currencyFormatter.format(booking.service.minimum_price)
                    : 'TBC'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-100 p-5 space-y-3">
            <p className="text-sm font-semibold text-slate-900">Need help?</p>
            {feedback && (
              <p
                className={`rounded-xl border px-3 py-2 text-xs ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {feedback.message}
              </p>
            )}
            <div className="space-y-2 text-sm text-slate-600">
              <Link href="/support" className="block rounded-xl border border-slate-200 px-3 py-2 font-semibold">
                Contact support
              </Link>
              <button
                type="button"
                onClick={openRescheduleModal}
                disabled={!canModifyBooking}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Reschedule
              </button>
              <button
                type="button"
                onClick={openCancelModal}
                disabled={!canModifyBooking}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel booking
              </button>
              {!canModifyBooking && (
                <p className="text-xs text-slate-500">Completed or cancelled bookings can no longer be changed.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ActionModal
        open={rescheduleOpen}
        title="Reschedule booking"
        description="Pick a new time that works for you. We’ll confirm availability with your provider."
        onClose={() => {
          if (!rescheduleMutation.isPending) setRescheduleOpen(false);
        }}
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            handleRescheduleSubmit();
          }}
        >
          <div>
            <label className="text-sm font-semibold text-slate-900">New date & time</label>
            <input
              type="datetime-local"
              value={rescheduleForm.datetime}
              onChange={(event) => setRescheduleForm((prev) => ({ ...prev, datetime: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-900">Notes (optional)</label>
            <textarea
              value={rescheduleForm.notes}
              onChange={(event) => setRescheduleForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              rows={3}
              placeholder="Let us know about access instructions or preferred windows"
            />
          </div>
          {rescheduleFormError && <p className="text-sm text-rose-600">{rescheduleFormError}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              onClick={() => setRescheduleOpen(false)}
              disabled={rescheduleMutation.isPending}
            >
              Close
            </button>
            <button
              type="submit"
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={rescheduleMutation.isPending}
            >
              {rescheduleMutation.isPending ? 'Sending…' : 'Submit request'}
            </button>
          </div>
        </form>
      </ActionModal>

      <ActionModal
        open={cancelOpen}
        title="Cancel booking"
        description="We’ll notify your provider immediately and confirm any applicable fees."
        onClose={() => {
          if (!cancelMutation.isPending) setCancelOpen(false);
        }}
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            handleCancelSubmit();
          }}
        >
          <div>
            <label className="text-sm font-semibold text-slate-900">Reason (optional)</label>
            <textarea
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              rows={3}
              placeholder="Tell us why you’re cancelling so we can improve."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              onClick={() => setCancelOpen(false)}
              disabled={cancelMutation.isPending}
            >
              Keep booking
            </button>
            <button
              type="submit"
              className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? 'Cancelling…' : 'Cancel booking'}
            </button>
          </div>
        </form>
      </ActionModal>

      <ConversationModal
        open={conversationOpen}
        onClose={() => setConversationOpen(false)}
        messages={jobMessages}
        messageInputs={messageInputs}
        onChangeInput={handleMessageInputChange}
        onSend={handleMessageSend}
        isLoading={isLoadingMessages}
        isSending={isSendingMessage}
        fallbackHref={messageHref}
        providerMessagingEnabled={providerMessagingEnabled}
      />

    </div>
  );
}

type ActionModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
};

function ActionModal({ open, title, description, onClose, children }: ActionModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4"
      role="dialog"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-slate-900">{title}</p>
            {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-slate-500"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

type ConversationMessage = JobMessage;

type ConversationModalProps = {
  open: boolean;
  onClose: () => void;
  messages: ConversationMessage[];
  messageInputs: Record<JobMessageChannel, string>;
  onChangeInput: (channel: JobMessageChannel, value: string) => void;
  onSend: (channel: JobMessageChannel) => void;
  fallbackHref: string;
  isLoading: boolean;
  isSending: boolean;
  providerMessagingEnabled: boolean;
};

function ConversationModal({
  open,
  onClose,
  messages,
  messageInputs,
  onChangeInput,
  onSend,
  fallbackHref,
  isLoading,
  isSending,
  providerMessagingEnabled,
}: ConversationModalProps) {
  if (!open) return null;
  const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
  const [activeChannel, setActiveChannel] = useState<JobMessageChannel>(
    providerMessagingEnabled ? 'provider' : 'support',
  );
  useEffect(() => {
    if (!providerMessagingEnabled) {
      setActiveChannel('support');
    }
  }, [providerMessagingEnabled]);
  const channelMessages = messages.filter((message) => message.channel === activeChannel);
  const currentInput = messageInputs[activeChannel];
  const channelCopy: Record<JobMessageChannel, { label: string; description: string }> = {
    provider: {
      label: 'Service provider',
      description: 'Coordinate directly with the professional handling your job.',
    },
    support: {
      label: 'ServiceHub team',
      description: 'Need help or have an issue? Chat with our concierge team.',
    },
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/50 px-4 pb-6" onClick={onClose}>
      <div
        className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Messages</p>
            <p className="text-2xl font-semibold text-slate-900">Stay in touch</p>
            <p className="text-sm text-slate-500">Select who you want to reach below.</p>
          </div>
          <a href={fallbackHref} className="text-xs font-semibold text-slate-500 hover:text-slate-900">
            Email support
          </a>
        </div>
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-3 text-sm font-medium">
          {(Object.keys(channelCopy) as JobMessageChannel[]).map((channel) => (
            <button
              key={channel}
              className={`rounded-full px-4 py-2 ${
                activeChannel === channel
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              onClick={() => setActiveChannel(channel)}
              disabled={channel === 'provider' && !providerMessagingEnabled}
            >
              {channelCopy[channel].label}
            </button>
          ))}
        </div>
        <div className="px-6 pt-3 text-xs text-slate-500">
          {activeChannel === 'provider' && !providerMessagingEnabled
            ? 'An admin will hand over the chat when your provider is ready.'
            : channelCopy[activeChannel].description}
        </div>
        <div className="max-h-[55vh] space-y-3 overflow-y-auto px-6 py-4">
          {isLoading && <p className="text-sm text-slate-500">Loading conversation…</p>}
          {!isLoading && channelMessages.length === 0 && (
            <p className="text-center text-sm text-slate-500">
              Start the conversation or <a href={fallbackHref} className="font-semibold text-brand-600">email support</a>.
            </p>
          )}
          {!isLoading &&
            channelMessages.map((message) => {
              const align = message.is_author ? 'justify-end' : 'justify-start';
              const bubble = message.is_author ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-900';
              return (
                <div key={message.id} className={`flex ${align}`}>
                  <div className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm ${bubble}`}>
                    <p className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
                      {message.author_display_name}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{message.body}</p>
                    <p className="mt-1 text-right text-[11px] opacity-80">
                      {timeFormatter.format(new Date(message.created_at))}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
        <form
          className="border-t border-slate-100 px-6 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSend(activeChannel);
          }}
        >
          <textarea
            value={currentInput}
            rows={3}
            onChange={(event) => onChangeInput(activeChannel, event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            placeholder={
              activeChannel === 'provider'
                ? 'Share updates with your provider...'
                : 'Ask the ServiceHub team for help...'
            }
            disabled={isSending || (activeChannel === 'provider' && !providerMessagingEnabled)}
          />
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              {activeChannel === 'provider'
                ? providerMessagingEnabled
                  ? 'Visible to your assigned provider.'
                  : 'Waiting for ServiceHub to hand over messaging.'
                : 'Shared only with the ServiceHub concierge team.'}
            </span>
            <button
              type="submit"
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={!currentInput.trim() || isSending || (activeChannel === 'provider' && !providerMessagingEnabled)}
            >
              {isSending ? 'Sending…' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
