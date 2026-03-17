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
import { StatusChip } from '@/components/shared/StatusChip';
import { quoteStatusMeta } from '@/features/quotes/types';
import { useQuote } from '@/features/quotes/hooks/useQuote';
import { useQuoteMutations } from '@/features/quotes/hooks/useQuoteMutations';
import { useJob } from '@/features/jobs/hooks/useJob';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { jobStatusMeta } from '@/features/jobs/types';

export function QuoteDetailsScreen({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const { can } = usePermissions();
  const canUpdate = can('quotes.update_own');
  const { quote, status, error, refresh } = useQuote(quoteId);
  const { submitQuote, withdrawQuote, isMutating } = useQuoteMutations(quoteId);
  const { job: linkedJob, status: jobStatus, error: jobError } = useJob(quote?.jobId ?? '');

  const isLoading = status === 'pending';
  const isJobContextLoading = jobStatus === 'pending';

  const summaryItems = useMemo(() => {
    if (!quote) return [];
    const statusMeta = quoteStatusMeta[quote.status];
    const customerName = linkedJob?.customer.name ?? quote.customer.name;
    const customerLocation = linkedJob?.customer.address ?? quote.customer.location;
    return [
      { label: 'Quote amount', value: quote.amount, description: statusMeta.label, tone: statusMeta.tone },
      { label: 'Estimated duration', value: quote.duration },
      { label: 'Expires on', value: quote.expiresOn, description: quote.createdAt },
      { label: 'Customer', value: customerName, description: customerLocation },
    ];
  }, [quote, linkedJob]);

  const handleSubmit = async () => {
    if (!quote) return;
    try {
      await submitQuote(quote.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleWithdraw = async () => {
    if (!quote) return;
    try {
      await withdrawQuote(quote.id);
    } catch (err) {
      console.error(err);
    }
  };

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
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
                  <StatusChip label={jobStatusMeta[linkedJob.status].label} tone={jobStatusMeta[linkedJob.status].tone} />
                </div>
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
                  {jobError ? 'Job context unavailable right now.' : 'Job details are restricted for your role.'}
                </p>
              )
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
              ...(canUpdate
                ? [
                    {
                      label: 'Submit quote',
                      tone: 'primary' as const,
                      disabled: isMutating,
                      onClick: handleSubmit,
                    },
                    {
                      label: 'Withdraw quote',
                      tone: 'ghost' as const,
                      disabled: isMutating,
                      onClick: handleWithdraw,
                    },
                  ]
                : []),
            ]}
            footer="Quote actions call FastAPI endpoints and refetch data."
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
