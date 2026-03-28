import { useRouter } from 'next/navigation';
import { SectionCard } from '@/components/shared/SectionCard';
import { SummaryGrid } from '@/features/dashboard/components/SummaryGrid';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { ProviderDashboardData } from '@/features/dashboard/types';
import { StatusChip } from '@/components/shared/StatusChip';
import { ProgressBar } from '@/components/shared/ProgressBar';

interface Props {
  data: ProviderDashboardData;
}

export function ProviderDashboard({ data }: Props) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <SummaryGrid items={data.kpis} columns={4} />

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title="Active jobs"
          description="Jobs scheduled for today and tomorrow"
        >
          <DataStateBoundary
            isEmpty={data.activeJobs.length === 0}
            emptyTitle="No active jobs"
            emptyDescription="When you pick up work it will appear here for quick access."
          >
            <ul className="space-y-4">
              {data.activeJobs.map((job) => (
                <li key={job.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">
                        {job.customer} · {job.location}
                      </p>
                    </div>
                    <StatusChip label={job.status.label} tone={job.status.tone} />
                  </div>
                  <dl className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <div>
                      <dt className="uppercase tracking-wide">Job ID</dt>
                      <dd className="font-semibold text-slate-800">{job.id}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wide">Window</dt>
                      <dd className="font-semibold text-slate-800">{job.window}</dd>
                    </div>
                  </dl>
                  <button
                    className="mt-3 inline-flex text-xs font-semibold text-brand-600"
                    onClick={() => router.push(`/jobs/${job.id}`)}
                  >
                    Open job details
                  </button>
                </li>
              ))}
            </ul>
          </DataStateBoundary>
        </SectionCard>

        <SectionCard title="Pending quotes" description="Finish and send outstanding quotes">
          <DataStateBoundary
            isEmpty={data.pendingQuotes.length === 0}
            emptyTitle="No pending quotes"
            emptyDescription="Draft or requested quotes will appear once assigned."
          >
            <ul className="space-y-3">
              {data.pendingQuotes.map((quote) => (
                <li key={quote.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{quote.customer}</p>
                      <p className="text-xs text-slate-500">{quote.request}</p>
                    </div>
                    <StatusChip label={quote.status.label} tone={quote.status.tone} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Submitted {quote.submitted}</span>
                    <span className="font-semibold text-slate-900">{quote.amount}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600">
                      Decline
                    </button>
                    <button className="flex-1 rounded-xl bg-brand-600 py-2 text-xs font-semibold text-white">
                      Send quote
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </DataStateBoundary>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          title="Today’s schedule"
          description="Snapshot for the next few visits"
          className="lg:col-span-2"
        >
          <DataStateBoundary
            isEmpty={data.schedule.length === 0}
            emptyTitle="No jobs scheduled"
            emptyDescription="Use the scheduler to add availability and bookings."
          >
            <ul className="space-y-3">
              {data.schedule.map((block) => (
                <li
                  key={`${block.time}-${block.title}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{block.time}</p>
                    <p className="text-xs text-slate-500">{block.duration}</p>
                  </div>
                  <div className="flex-1 px-4">
                    <p className="font-medium text-slate-800">{block.title}</p>
                    <p className="text-xs text-slate-500">{block.status.label}</p>
                  </div>
                  <StatusChip label={block.status.label} tone={block.status.tone} />
                </li>
              ))}
            </ul>
          </DataStateBoundary>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Profile completion" description="Finish onboarding tasks">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">{data.onboarding.completion}% complete</span>
                <span className="text-xs text-slate-500">Verified data keeps you bookable</span>
              </div>
              <ProgressBar value={data.onboarding.completion} />
              <ul className="space-y-2">
                {data.onboarding.steps.map((step) => (
                  <li key={step.label} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700">{step.label}</span>
                    <span className={step.completed ? 'text-emerald-600' : 'text-amber-600'}>
                      {step.completed ? 'Completed' : 'Pending'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </SectionCard>

          <SectionCard title="Earnings summary" description="Payout overview">
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Current week</p>
                <p className="text-2xl font-semibold text-slate-900">{data.earnings.net}</p>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pending payout</span>
                <span className="font-semibold text-slate-900">{data.earnings.pending}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Platform fees</span>
                <span className="font-semibold text-rose-600">-{data.earnings.platformFees}</span>
              </div>
              <div className="rounded-xl bg-slate-50/80 p-3 text-xs text-slate-500">
                Detailed earnings analytics will live here once payouts are wired to the backend.
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
