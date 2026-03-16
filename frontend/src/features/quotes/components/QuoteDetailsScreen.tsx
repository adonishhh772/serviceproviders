'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { SummaryStrip } from '@/components/shared/SummaryStrip';
import { SectionCard } from '@/components/shared/SectionCard';
import { DetailSidePanel } from '@/components/shared/DetailSidePanel';
import { TimelineCard } from '@/components/shared/TimelineCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { quoteStatusMeta } from '@/features/quotes/types';
import { useQuotesData } from '@/features/quotes/hooks/useQuotesData';
import { useJobsData } from '@/features/jobs/hooks/useJobsData';
import { StatusChip } from '@/components/shared/StatusChip';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { jobStatusMeta } from '@/features/jobs/types';

export function QuoteDetailsScreen({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const { getQuoteById, status, error, refresh } = useQuotesData();
  const { getJobById, status: jobsStatus, error: jobsError } = useJobsData();
  const { can } = usePermissions();
  const canUpdate = can('quotes.update_own');

  const quote = useMemo(() => getQuoteById(quoteId), [getQuoteById, quoteId]);
  const linkedJob = useMemo(() => (quote ? getJobById(quote.jobId) : undefined), [getJobById, quote]);
  const isLoading = status === 'idle' || status === 'loading';
  const isJobContextLoading = jobsStatus === 'idle' || jobsStatus === 'loading';

  if (isLoading) {
    return <LoadingState label="Loading quote details..." />;
  }

  if (error) {
    return (
      <SectionCard title="Quote details">
        <ErrorState
          title="Unable to load quote"
          description={error}
          action={
            <button
              onClick={refresh}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow"
            >
              Retry
            </button>
          }
        />
      </SectionCard>
    );
  }

  if (!quote) {
    return (
      <SectionCard title="Quote not found">
        <EmptyState
          title="This quote is unavailable"
          description="It may have been removed or you do not have access."
          action={
            <button
              onClick={() => router.push('/quotes')}
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Back to quotes
            </button>
          }
        />
      </SectionCard>
    );
  }

  const statusMeta = quoteStatusMeta[quote.status];

  const summaryItems = [
    { label: 'Quote amount', value: quote.amount, description: statusMeta.label, tone: statusMeta.tone },
    { label: 'Estimated duration', value: quote.duration },
    { label: 'Expires on', value: quote.expiresOn, description: quote.createdAt },
    { label: 'Customer', value: quote.customer.name, description: quote.customer.location },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Quote ${quote.id}`}
        description={`Linked to job ${quote.jobId}`}
        actions={
          <button
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            onClick={() => router.push('/quotes')}
          >
            Back to quotes
          </button>
        }
      />

      <SummaryStrip items={summaryItems} />

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <SectionCard title="Pricing breakdown">
            <dl className="space-y-3 text-sm text-slate-600">
              {quote.pricingBreakdown.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <dt>{item.label}</dt>
                  <dd className="font-semibold text-slate-900">{item.value}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>

          <SectionCard title="Linked job" description={linkedJob ? linkedJob.reference : 'Job overview'}>
            {isJobContextLoading && <p className="text-sm text-slate-600">Loading job context...</p>}
            {!isJobContextLoading && linkedJob ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Customer</p>
                  <p className="text-sm font-semibold text-slate-900">{linkedJob.customer.name}</p>
                  <p className="text-xs text-slate-500">{linkedJob.location}</p>
                </div>
                {linkedJob && (
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
                    <StatusChip label={jobStatusMeta[linkedJob.status].label} tone={jobStatusMeta[linkedJob.status].tone} />
                  </div>
                )}
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Scheduled</p>
                  <p className="text-sm text-slate-800">{linkedJob.scheduledFor}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Provider</p>
                  <p className="text-sm text-slate-800">{linkedJob.assignedProvider.name}</p>
                </div>
              </div>
            ) : (
              !isJobContextLoading && (
                <p className="text-sm text-slate-600">
                  {jobsError ? 'Job context unavailable right now.' : 'Job details are restricted for your role.'}
                </p>
              )
            )}
            {jobsStatus === 'error' && jobsError && (
              <p className="mt-2 text-xs text-rose-600">Unable to load job context: {jobsError}</p>
            )}
            <Link href={`/jobs/${quote.jobId}`} className="mt-3 inline-flex text-sm font-semibold text-brand-600">
              Open job
            </Link>
          </SectionCard>

          <SectionCard title="Provider notes">
            <p className="text-sm text-slate-700">{quote.notes}</p>
          </SectionCard>

          <TimelineCard title="Quote activity" events={quote.timeline} />
        </div>

        <div className="space-y-4">
          <DetailSidePanel
            title="Quote actions"
            description="Next best actions"
            actions={[
              ...(canUpdate ? [{ label: 'Edit quote', tone: 'primary' as const }] : []),
              { label: 'Send customer reminder', tone: 'ghost' },
              { label: 'Message provider', tone: 'ghost' },
            ]}
            footer="Actions are mocked until backend workflows are wired."
          />

          <SectionCard title="Meta">
            <dl className="space-y-3 text-sm text-slate-600">
              <div className="flex justify-between">
                <dt>Created</dt>
                <dd>{quote.createdAt}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Provider</dt>
                <dd>{quote.provider.name}</dd>
              </div>
            </dl>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
