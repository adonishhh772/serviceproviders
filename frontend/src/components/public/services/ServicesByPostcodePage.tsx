'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { PostcodeResultsHeader } from '@/components/public/services/PostcodeResultsHeader';
import { ServicesFilterBar } from '@/components/public/services/ServicesFilterBar';
import { ServiceCategoryCard } from '@/components/public/services/ServiceCategoryCard';
import { Card } from '@/components/ui/card';
import { useServicesByPostcode } from '@/hooks/useServicesByPostcode';
import { ServiceCategoryGroup, ServiceFilters } from '@/data/public/services';

const defaultFilters: ServiceFilters = {
  category: 'all',
  bookingMode: 'all',
  emergencyOnly: false,
};

export function ServicesByPostcodePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialPostcode = searchParams.get('postcode') ?? 'SW1A 1AA';
  const initialCategory = searchParams.get('category') ?? 'all';
  const initialBooking = (searchParams.get('booking') as ServiceFilters['bookingMode']) ?? 'all';
  const initialEmergency = searchParams.get('emergency') === 'true';
  const [postcode, setPostcode] = useState(initialPostcode);
  const [filters, setFilters] = useState<ServiceFilters>({
    category: (initialCategory as ServiceFilters['category']) ?? 'all',
    bookingMode: ['instant', 'guided', 'quote'].includes(initialBooking) ? initialBooking : 'all',
    emergencyOnly: initialEmergency,
  });
  const { data, isLoading, isError, error, refetch } = useServicesByPostcode(postcode, filters);

  const searchParamPostcode = searchParams.get('postcode');

  useEffect(() => {
    const next = searchParamPostcode;
    if (next && next !== postcode) {
      setPostcode(next.toUpperCase());
      setFilters(defaultFilters);
    }
  }, [searchParamPostcode, postcode]);

  const categoryOptions = useMemo(() => data?.availableCategories ?? [], [data?.availableCategories]);

  const pageHeading = data?.supported
    ? `Showing ${data.categories.length} categor${data.categories.length === 1 ? 'y' : 'ies'}`
    : 'Coverage availability';

  const updateUrl = (nextPostcode: string, nextFilters: ServiceFilters) => {
    const params = new URLSearchParams();
    params.set('postcode', nextPostcode);
    if (nextFilters.category !== 'all') params.set('category', nextFilters.category);
    if (nextFilters.bookingMode !== 'all') params.set('booking', nextFilters.bookingMode);
    if (nextFilters.emergencyOnly) params.set('emergency', 'true');
    router.replace(`/services?${params.toString()}`, { scroll: false });
  };

  function handlePostcodeSubmit(value: string) {
    const normalized = value.trim().toUpperCase();
    const nextFilters = defaultFilters;
    setPostcode(normalized);
    setFilters(nextFilters);
    updateUrl(normalized, nextFilters);
  }

  function handleFiltersChange(next: ServiceFilters) {
    setFilters(next);
    updateUrl(postcode, next);
  }

  return (
    <div className="bg-slate-50 py-16">
      <PublicPageContainer className="space-y-8">
        <PostcodeResultsHeader postcode={postcode} onSubmit={handlePostcodeSubmit} isLoading={isLoading} />
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Results</p>
            <h2 className="text-2xl font-semibold text-slate-900">{pageHeading}</h2>
          </div>
          <ServicesFilterBar filters={filters} categories={categoryOptions} onChange={handleFiltersChange} />
        </div>
        <ResultsSection
          isLoading={isLoading}
          isError={isError}
          errorMessage={error?.message}
          dataSupported={data?.supported ?? false}
          categories={data?.categories ?? []}
          onRetry={() => refetch()}
          postcode={postcode}
        />
      </PublicPageContainer>
    </div>
  );
}

type ResultsProps = {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  dataSupported: boolean;
  categories: ServiceCategoryGroup[];
  onRetry: () => void;
  postcode: string;
};

function ResultsSection({
  isLoading,
  isError,
  errorMessage,
  dataSupported,
  categories,
  onRetry,
  postcode,
}: ResultsProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (isError) {
    return <ErrorState message={errorMessage} onRetry={onRetry} />;
  }

  if (!dataSupported) {
    return <UnsupportedPostcodeState postcode={postcode} />;
  }

  if (!categories.length) {
    return <EmptyFilterState />;
  }

  return (
    <div className="space-y-6">
      {categories.map((category) => (
        <ServiceCategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} className="h-40 animate-pulse bg-slate-100" />
      ))}
    </div>
  );
}

type ErrorStateProps = {
  message?: string;
  onRetry: () => void;
};

function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Card className="space-y-4 p-8 text-center">
      <p className="text-lg font-semibold text-slate-900">Something went wrong</p>
      <p className="text-sm text-slate-500">
        {message ?? 'We could not load services right now. Please try again shortly.'}
      </p>
      <button
        onClick={onRetry}
        className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
      >
        Retry
      </button>
    </Card>
  );
}

function UnsupportedPostcodeState({ postcode }: { postcode: string }) {
  return (
    <Card className="space-y-3 p-8 text-center">
      <p className="text-2xl font-semibold text-slate-900">We are expanding to {postcode}</p>
      <p className="text-sm text-slate-600">
        Leave your details and we&apos;ll notify you when ServiceHub is live in your neighbourhood.
      </p>
    </Card>
  );
}

function EmptyFilterState() {
  return (
    <Card className="space-y-3 p-8 text-center">
      <p className="text-lg font-semibold text-slate-900">No services match your filters</p>
      <p className="text-sm text-slate-600">
        Try switching categories, booking mode, or turning off emergency-only to explore more options.
      </p>
    </Card>
  );
}
