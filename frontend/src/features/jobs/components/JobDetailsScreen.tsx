'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { SummaryStrip } from '@/components/shared/SummaryStrip';
import { SectionCard } from '@/components/shared/SectionCard';
import { TimelineCard } from '@/components/shared/TimelineCard';
import { DetailSidePanel } from '@/components/shared/DetailSidePanel';
import { StatusChip } from '@/components/shared/StatusChip';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useJobsData } from '@/features/jobs/hooks/useJobsData';
import { jobStatusMeta } from '@/features/jobs/types';
import { quoteStatusMeta } from '@/features/quotes/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

export function JobDetailsScreen({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { getJobById, status, error, refresh } = useJobsData();
  const { can } = usePermissions();
  const canAssign = can('jobs.assign');
  const canUpdateStatus = can('jobs.update_status');

  const job = useMemo(() => getJobById(jobId), [getJobById, jobId]);
  const isLoading = status === 'idle' || status === 'loading';

  if (isLoading) {
    return <LoadingState label="Loading job details..." />;
  }

  if (error) {
    return (
      <SectionCard title="Job details">
        <ErrorState
          title="Unable to load job details"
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

  if (!job) {
    return (
      <SectionCard title="Job not found">
        <EmptyState
          title="We couldn't find this job"
          description="It may have been removed or you may not have access."
          action={
            <button
              onClick={() => router.push('/jobs')}
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Back to jobs
            </button>
          }
        />
      </SectionCard>
    );
  }

  const statusMeta = jobStatusMeta[job.status];

  const summaryItems = [
    { label: 'Status', value: statusMeta.label, description: statusMeta.description, tone: statusMeta.tone },
    { label: 'Scheduled', value: job.scheduledFor, description: job.eta ? `ETA ${job.eta}` : job.duration },
    { label: 'Job value', value: job.value, description: job.priority },
    { label: 'Provider', value: job.assignedProvider.name, description: `Rating ${job.assignedProvider.rating}` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={job.reference}
        description={`Job ${job.id} for ${job.customer.name}`}
        actions={
          <button
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            onClick={() => router.push('/jobs')}
          >
            Back to jobs
          </button>
        }
      />

      <SummaryStrip items={summaryItems} />

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <SectionCard title="Customer details">
            <dl className="grid gap-4 sm:grid-cols-2 text-sm text-slate-600">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Name</dt>
                <dd className="font-semibold text-slate-900">{job.customer.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Phone</dt>
                <dd>{job.customer.phone}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Email</dt>
                <dd>{job.customer.email}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Address</dt>
                <dd>{job.customer.address}</dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Service details">
            <dl className="grid gap-4 sm:grid-cols-2 text-sm text-slate-600">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Service</dt>
                <dd className="font-semibold text-slate-900">{job.service.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Category</dt>
                <dd>{job.service.category}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">SLA</dt>
                <dd>{job.service.sla}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Duration</dt>
                <dd>{job.duration}</dd>
              </div>
            </dl>
            {job.service.notes && (
              <p className="mt-3 rounded-xl bg-slate-50/80 p-3 text-sm text-slate-600">{job.service.notes}</p>
            )}
          </SectionCard>

          {job.quote && (
            <SectionCard
              title="Quote summary"
              description={`Quote ${job.quote.id}`}
              actions={
                <Link href={`/quotes/${job.quote.id}`} className="text-sm font-semibold text-brand-600">
                  View quote
                </Link>
              }
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Amount</p>
                  <p className="text-lg font-semibold text-slate-900">{job.quote.amount}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Expires</p>
                  <p className="text-lg font-semibold text-slate-900">{job.quote.expires}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
                  <StatusChip
                    label={quoteStatusMeta[job.quote.status].label}
                    tone={quoteStatusMeta[job.quote.status].tone}
                  />
                </div>
              </div>
            </SectionCard>
          )}

          <TimelineCard title="Activity timeline" events={job.timeline} />
        </div>

        <div className="space-y-4">
          <DetailSidePanel
            title="Job actions"
            description="Actions adjust based on your permissions."
            actions={[
              ...(canUpdateStatus
                ? [{ label: 'Update Status', tone: 'primary' as const }]
                : []),
              ...(canAssign ? [{ label: 'Reassign Provider', tone: 'ghost' as const }] : []),
              { label: 'Message Customer', tone: 'ghost' as const },
            ]}
            footer="Actions are mocked for now. The real integration will trigger workflows."
          />

          <SectionCard title="Internal notes">
            <p className="text-sm text-slate-600">{job.notes ?? 'No notes recorded yet.'}</p>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
