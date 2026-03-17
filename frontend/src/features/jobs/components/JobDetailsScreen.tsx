'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { SummaryStrip } from '@/components/shared/SummaryStrip';
import { SectionCard } from '@/components/shared/SectionCard';
import { TimelineCard } from '@/components/shared/TimelineCard';
import { DetailSidePanel } from '@/components/shared/DetailSidePanel';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useJob } from '@/features/jobs/hooks/useJob';
import { useJobMutations } from '@/features/jobs/hooks/useJobMutations';
import { jobStatusMeta, JobStatusCode } from '@/features/jobs/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

export function JobDetailsScreen({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { can } = usePermissions();
  const canAssign = can('jobs.assign');
  const canUpdateStatus = can('jobs.update_status');
  const { job, status, error, refresh } = useJob(jobId);
  const { assignProvider, updateStatus, isMutating } = useJobMutations(jobId);

  const isLoading = status === 'pending';

  const summaryItems = useMemo(() => {
    if (!job) return [];
    const statusMeta = jobStatusMeta[job.status];
    return [
      { label: 'Status', value: statusMeta.label, description: statusMeta.description, tone: statusMeta.tone },
      { label: 'Scheduled', value: job.scheduledFor, description: job.duration },
      { label: 'Job value', value: job.value, description: job.priority },
      { label: 'Provider', value: job.assignedProvider.name, description: job.assignedProvider.rating },
    ];
  }, [job]);

  const handleAssign = async () => {
    if (!job) return;
    const providerId = window.prompt('Enter provider ID to assign:');
    if (!providerId) return;
    try {
      await assignProvider({ jobId: job.id, providerId });
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusUpdate = async () => {
    if (!job) return;
    const nextStatus = window.prompt(
      `Enter new status (${Object.keys(jobStatusMeta).join(', ')}):`,
      job.status,
    ) as JobStatusCode | null;
    if (!nextStatus) return;
    if (!jobStatusMeta[nextStatus]) {
      console.error('Invalid status');
      return;
    }
    try {
      await updateStatus({ jobId: job.id, newStatus: nextStatus });
    } catch (err) {
      console.error(err);
    }
  };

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
                <dd>{job.customer.phone ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Email</dt>
                <dd>{job.customer.email ?? '—'}</dd>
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
                <dt className="text-xs uppercase tracking-wide text-slate-500">Duration</dt>
                <dd>{job.duration}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Location</dt>
                <dd>{job.location}</dd>
              </div>
            </dl>
            {job.service.notes && (
              <p className="mt-3 rounded-xl bg-slate-50/80 p-3 text-sm text-slate-600">{job.service.notes}</p>
            )}
          </SectionCard>

          <SectionCard title="Internal notes">
            <p className="text-sm text-slate-600">{job.notes ?? 'No notes recorded yet.'}</p>
          </SectionCard>

          <TimelineCard title="Activity timeline" events={job.timeline} />
        </div>

        <div className="space-y-4">
          <DetailSidePanel
            title="Job actions"
            description="Actions adjust based on your permissions."
            actions={[
              ...(canUpdateStatus
                ? [
                    {
                      label: 'Update Status',
                      tone: 'primary' as const,
                      disabled: isMutating,
                      onClick: handleStatusUpdate,
                    },
                  ]
                : []),
              ...(canAssign
                ? [
                    {
                      label: job.assignedProvider.id ? 'Reassign Provider' : 'Assign Provider',
                      tone: 'ghost' as const,
                      disabled: isMutating,
                      onClick: handleAssign,
                    },
                  ]
                : []),
            ]}
            footer="Actions call the FastAPI jobs endpoints directly."
          />
        </div>
      </div>
    </div>
  );
}
