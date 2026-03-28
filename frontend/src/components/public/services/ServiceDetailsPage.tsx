'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PricingInfoCard } from '@/components/public/services/PricingInfoCard';
import { StickyBookingSummary } from '@/components/public/services/StickyBookingSummary';
import { BookingModeBadge } from '@/components/public/services/BookingModeBadge';
import { useServiceDetails } from '@/hooks/useServiceDetails';
import { bookingModeLabels, ProviderSummary } from '@/data/public/services';
import {
  ServiceBookingRequestPayload,
  ServiceBookingResponsePayload,
  submitServiceBooking,
} from '@/data/public/services';
import { ServiceBookingDrawer } from '@/components/public/services/ServiceBookingDrawer';

type Props = {
  categoryId: string;
  serviceId: string;
};

export function ServiceDetailsPage({ categoryId, serviceId }: Props) {
  const [postcode, setPostcode] = useState('SW1A 1AA');
  const [input, setInput] = useState(postcode);
  const { data, isLoading, isError, error, refetch } = useServiceDetails(categoryId, serviceId, postcode);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const bookingMutation = useMutation<
    ServiceBookingResponsePayload,
    Error,
    { serviceId: string; payload: ServiceBookingRequestPayload }
  >({
    mutationFn: ({ serviceId, payload }) => submitServiceBooking(serviceId, payload),
  });

  function handlePostcodeSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = input.trim();
    if (!next || next === postcode) return;
    setPostcode(next.toUpperCase());
  }

  if (isLoading) {
    return (
      <PublicPageContainer className="py-16">
        <Card className="h-64 animate-pulse bg-slate-100" />
      </PublicPageContainer>
    );
  }

  if (isError || !data) {
    return (
      <PublicPageContainer className="py-16">
        <Card className="space-y-3 p-6 text-center">
          <p className="text-lg font-semibold text-slate-900">Unable to load service</p>
          <p className="text-sm text-slate-600">{error?.message ?? 'Please try again shortly.'}</p>
          <button
            onClick={() => refetch()}
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Retry
          </button>
        </Card>
      </PublicPageContainer>
    );
  }

  const { service, providers } = data;
  const serviceUuid = service.id;

  const closeBookingDrawer = () => {
    setBookingDrawerOpen(false);
    bookingMutation.reset();
  };
  const handleBookingSubmit = async (payload: ServiceBookingRequestPayload) => {
    await bookingMutation.mutateAsync({ serviceId: serviceUuid, payload });
  };

  return (
    <div className="bg-slate-50 py-16">
      <PublicPageContainer>
        <nav className="text-sm text-slate-500">
          <Link href="/services" className="hover:text-slate-900">
            Services
          </Link>{' '}
          /{' '}
          <Link href={`/services/${categoryId}`} className="hover:text-slate-900">
            {data.categoryName}
          </Link>{' '}
          / <span className="text-slate-900">{service.title}</span>
        </nav>
        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-8">
            <Card className="space-y-4 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <BookingModeBadge mode={service.bookingMode} />
                {service.isSameDay && (
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                    Same-day
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-semibold text-slate-900">{service.title}</h1>
              {service.heroCopy && <p className="text-base text-slate-600">{service.heroCopy}</p>}
              {service.description && <p className="text-sm text-slate-500">{service.description}</p>}
              <div className="grid gap-4 md:grid-cols-3">
                <InfoItem label="Starting price" value={service.startingPrice} />
                <InfoItem label="Estimated duration" value={service.duration ?? 'Contact for details'} />
                <InfoItem label="Booking mode" value={service.bookingMode} isMode />
              </div>
              {service.availabilityNote && (
                <p className="rounded-2xl bg-slate-50 px-5 py-3 text-sm text-slate-600">{service.availabilityNote}</p>
              )}
              <form onSubmit={handlePostcodeSubmit} className="flex flex-col gap-3 md:flex-row">
                <Input value={input} onChange={(event) => setInput(event.target.value)} aria-label="Update postcode" />
                <button
                  type="submit"
                  className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-brand-500/30 hover:bg-brand-500"
                >
                  Update postcode
                </button>
              </form>
              <p className="text-sm text-slate-500">
                Showing availability near <span className="font-semibold text-slate-900">{postcode}</span>
              </p>
            </Card>
            {service.pricing.length > 0 && (
              <PricingInfoCard
                title="How pricing works"
                items={service.pricing.map((item) => ({
                  label: item.label,
                  description: item.description ?? item.amount ?? '',
                }))}
              />
            )}
            {providers.length > 0 && <ProviderList providers={providers} />}
            {service.faq.length > 0 && <FAQ items={service.faq} />}
          </div>
          <StickyBookingSummary
            priceLabel={service.startingPrice}
            duration={service.duration}
            bookingMode={service.bookingMode}
            availabilityNote={service.availabilityNote}
            onContinue={() => setBookingDrawerOpen(true)}
            isBusy={bookingMutation.isPending}
          />
        </div>
      </PublicPageContainer>
      <ServiceBookingDrawer
        open={bookingDrawerOpen}
        onClose={closeBookingDrawer}
        defaultPostcode={postcode}
        serviceName={service.title}
        onSubmit={handleBookingSubmit}
        isSubmitting={bookingMutation.isPending}
        success={bookingMutation.data ?? null}
        errorMessage={bookingMutation.isError ? bookingMutation.error.message : null}
        onReset={() => bookingMutation.reset()}
      />
    </div>
  );
}

function InfoItem({ label, value, isMode }: { label: string; value: string; isMode?: boolean }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
      <p className="text-slate-500">{label}</p>
      <p className="text-base font-semibold text-slate-900">
        {isMode ? bookingModeLabels[value as keyof typeof bookingModeLabels] ?? value : value}
      </p>
    </div>
  );
}

function FAQ({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <Card className="space-y-4 p-6">
      <p className="text-lg font-semibold text-slate-900">Frequently asked questions</p>
      <div className="space-y-4">
        {items.map((item) => (
          <details key={item.question} className="rounded-2xl border border-slate-100 bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900">
              {item.question}
            </summary>
            <p className="mt-2 text-sm text-slate-600">{item.answer}</p>
          </details>
        ))}
      </div>
    </Card>
  );
}

function ProviderList({ providers }: { providers: ProviderSummary[] }) {
  return (
    <Card className="space-y-4 p-6">
      <p className="text-lg font-semibold text-slate-900">Available providers</p>
      <ul className="space-y-3">
        {providers.map((provider) => (
          <li
            key={provider.id}
            className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm text-slate-700"
          >
            <div>
              <p className="font-semibold text-slate-900">{provider.displayName ?? 'Verified provider'}</p>
              {provider.status && <p className="text-xs uppercase text-slate-500">{provider.status}</p>}
            </div>
            <span className="text-xs text-slate-500">{provider.basePostcode ?? 'UK-wide'}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
