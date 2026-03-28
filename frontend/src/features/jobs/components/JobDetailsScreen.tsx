'use client';

import { useMemo, useState } from 'react';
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
import { useAuthStore } from '@/store/authStore';
import { AssignProviderDrawer } from '@/features/jobs/components/AssignProviderDrawer';
import { UpdateJobStatusDrawer } from '@/features/jobs/components/UpdateJobStatusDrawer';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useJobMessages } from '@/features/jobs/hooks/useJobMessages';
import type { JobMessageChannel } from '@/features/jobs/api/jobMessagesApi';

export function JobDetailsScreen({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { can } = usePermissions();
  const canAssign = can('jobs.assign');
  const canUpdateStatus = can('jobs.update_status');
  const { job, status, error, refresh } = useJob(jobId);
  const {
    assignProvider,
    updateStatus,
    deleteJob,
    handoverMessaging,
    isAssigning,
    isUpdatingStatus,
    isDeleting,
    isHandingOverMessaging,
    isMutating,
  } = useJobMutations(jobId);
  const [assignDrawerOpen, setAssignDrawerOpen] = useState(false);
  const [statusDrawerOpen, setStatusDrawerOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [jobMessageInput, setJobMessageInput] = useState('');
  const jobMessagesState = useJobMessages(jobId, { channel: isProviderView ? 'provider' : undefined });
  const providerMessagingEnabled = job?.providerMessagingEnabled ?? false;
  const canSendMessages = !isProviderView || providerMessagingEnabled;
  const [messageChannel, setMessageChannel] = useState<JobMessageChannel>('provider');
  const session = useAuthStore((state) => state.session);
  const isProviderView = Boolean(
    session?.user.permissions.includes('jobs.read_own') && !session?.user.permissions.includes('jobs.read_all')
  );

  const isLoading = status === 'pending';

  const summaryItems = useMemo(() => {
    if (!job) return [];
    const statusMeta = jobStatusMeta[job.status];
    return [
      { label: 'Status', value: statusMeta.label, description: statusMeta.description, tone: statusMeta.tone },
      { label: 'Scheduled', value: job.scheduledFor || 'Awaiting schedule', description: job.duration },
      { label: 'Job value', value: job.value, description: job.priority },
      { label: 'Provider', value: job.assignedProvider.name, description: job.assignedProvider.rating },
    ];
  }, [job]);

  const handleAssignProvider = async (providerId: string) => {
    if (!job) return;
    await assignProvider({ jobId: job.id, providerId });
  };

  const handleStatusSubmit = async ({ status, note }: { status: JobStatusCode; note?: string }) => {
    if (!job) return;
    await updateStatus({ jobId: job.id, newStatus: status, note });
  };

  const handleDeleteJob = async () => {
    if (!job) return;
    setDeleteConfirmOpen(true);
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
          {!isProviderView ? (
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
          ) : (
            <SectionCard title="Customer details">
              <dl className="grid gap-4 text-sm text-slate-600">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Location</dt>
                  <dd className="font-semibold text-slate-900">{job.location}</dd>
                </div>
              </dl>
            </SectionCard>
          )}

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
                      onClick: () => setStatusDrawerOpen(true),
                    },
                  ]
                : []),
              ...(canAssign
                ? [
                    {
                      label: job.assignedProvider.id ? 'Reassign Provider' : 'Assign Provider',
                      tone: 'ghost' as const,
                      disabled: isMutating,
                      onClick: () => setAssignDrawerOpen(true),
                    },
                    {
                      label: 'Delete job',
                      tone: 'danger' as const,
                      disabled: isDeleting,
                      onClick: handleDeleteJob,
                    },
                  ]
                : []),
            ]}
            footer="Actions call the FastAPI jobs endpoints directly."
          />
          <SectionCard title="Messages">
            {!isProviderView && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50/70 p-3 text-sm text-slate-600">
                <span>
                  {providerMessagingEnabled
                    ? 'Provider has the live chat handover.'
                    : 'Provider cannot message the customer until you hand it over.'}
                </span>
                {!providerMessagingEnabled && (
                  <button
                    type="button"
                    className="rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                    onClick={() => handoverMessaging(job.id)}
                    disabled={isHandingOverMessaging}
                  >
                    {isHandingOverMessaging ? 'Handing over…' : 'Hand over to provider'}
                  </button>
                )}
              </div>
            )}
            {jobMessagesState.isLoading ? (
              <p className="text-sm text-slate-500">Loading conversation…</p>
            ) : jobMessagesState.messages.length === 0 ? (
              <p className="text-sm text-slate-500">No messages yet.</p>
            ) : (
              <ul className="space-y-3 text-sm text-slate-600">
                {jobMessagesState.messages.map((message) => (
                  <li key={message.id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {message.author_display_name}
                    </p>
                    <p className="text-slate-900">{message.body}</p>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">
                      {message.channel === 'support' ? 'Support' : 'Provider'} ·{' '}
                      {new Date(message.created_at).toLocaleString('en-GB')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <form
              className="mt-4 space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!jobMessageInput.trim()) return;
                jobMessagesState.sendMessage(jobMessageInput.trim(), messageChannel);
                setJobMessageInput('');
              }}
            >
              {!isProviderView && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Send to</p>
                  <div className="mt-2 flex gap-2 text-xs font-semibold">
                    {(['provider', 'support'] as JobMessageChannel[]).map((channel) => (
                      <button
                        key={channel}
                        type="button"
                        className={`rounded-full px-3 py-1 ${
                          messageChannel === channel
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        onClick={() => setMessageChannel(channel)}
                      >
                        {channel === 'provider' ? 'Provider thread' : 'Support thread'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <textarea
                value={jobMessageInput}
                onChange={(event) => setJobMessageInput(event.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder={
                  messageChannel === 'provider'
                    ? 'Send a note to the customer or provider'
                    : 'Message the customer directly'
                }
                disabled={jobMessagesState.isSending || !canSendMessages}
              />
              <button
                type="submit"
                className="w-full rounded-full bg-brand-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
                disabled={!jobMessageInput.trim() || jobMessagesState.isSending || !canSendMessages}
              >
                {jobMessagesState.isSending ? 'Sending…' : 'Send message'}
              </button>
              {isProviderView && !providerMessagingEnabled && (
                <p className="text-xs text-slate-500">
                  Wait for an admin to hand over messaging before contacting the customer.
                </p>
              )}
            </form>
          </SectionCard>
        </div>
      </div>
      <AssignProviderDrawer
        open={assignDrawerOpen}
        onClose={() => setAssignDrawerOpen(false)}
        jobReference={job.reference}
        onAssign={handleAssignProvider}
        isSubmitting={isAssigning}
      />
      <UpdateJobStatusDrawer
        open={statusDrawerOpen}
        onClose={() => setStatusDrawerOpen(false)}
        currentStatus={job.status}
        onSubmit={handleStatusSubmit}
        isSubmitting={isUpdatingStatus}
      />
      <ConfirmDialog
        open={deleteConfirmOpen}
        title="Delete job"
        description="This permanently removes the job and its timeline."
        confirmLabel="Delete job"
        cancelLabel="Cancel"
        tone="danger"
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!job) return;
          await deleteJob(job.id);
          setDeleteConfirmOpen(false);
          router.push('/jobs');
        }}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
  );
}
