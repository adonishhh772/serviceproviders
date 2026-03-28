import { SectionCard } from '@/components/shared/SectionCard';
import { SummaryGrid } from '@/features/dashboard/components/SummaryGrid';
import { DashboardTable } from '@/features/dashboard/components/DashboardTable';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { AdminDashboardData } from '@/features/dashboard/types';
import { StatusChip } from '@/components/shared/StatusChip';
import { cn } from '@/lib/utils/cn';

interface Props {
  data: AdminDashboardData;
}

export function AdminDashboard({ data }: Props) {
  return (
    <div className="space-y-6">
      <SummaryGrid items={data.kpis} />

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          title="Recent jobs"
          description="Latest activity happening across your network"
          className="lg:col-span-2"
          actions={<a className="text-sm font-semibold text-brand-600">View all</a>}
        >
          <DataStateBoundary
            isEmpty={data.recentJobs.length === 0}
            emptyTitle="No recent jobs"
            emptyDescription="Newly created jobs will appear here for quick review."
          >
            <DashboardTable
              dense
              data={data.recentJobs}
              getKey={(row) => row.id}
              columns={[
                { header: 'Job ID', render: (row) => <span className="font-semibold text-slate-900">{row.id}</span> },
                {
                  header: 'Service',
                  render: (row) => (
                    <div>
                      <p className="font-medium text-slate-800">{row.service}</p>
                      <p className="text-xs text-slate-500">{row.location}</p>
                    </div>
                  ),
                },
                {
                  header: 'Provider',
                  render: (row) => (
                    <div className="text-sm">
                      <p className="text-slate-800">{row.provider}</p>
                      <p className="text-xs text-slate-500">{row.eta}</p>
                    </div>
                  ),
                },
                {
                  header: 'Status',
                  className: 'w-32',
                  render: (row) => <StatusChip label={row.status.label} tone={row.status.tone} />,
                },
                {
                  header: 'Value',
                  className: 'text-right',
                  render: (row) => <span className="font-semibold text-slate-900">{row.value}</span>,
                },
              ]}
            />
          </DataStateBoundary>
        </SectionCard>

        <SectionCard
          title="Pending provider approvals"
          description="Compliance reviews requiring action"
        >
          <DataStateBoundary
            isEmpty={data.pendingApprovals.length === 0}
            emptyTitle="No providers waiting"
            emptyDescription="You are up to date with onboarding reviews."
          >
            <ul className="space-y-4">
              {data.pendingApprovals.map((approval) => (
                <li key={approval.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{approval.name}</p>
                      <p className="text-xs text-slate-500">{approval.trade}</p>
                    </div>
                    <StatusChip label={approval.status.label} tone={approval.status.tone} />
                  </div>
                  <dl className="mt-3 space-y-1 text-xs text-slate-500">
                    <div className="flex justify-between">
                      <dt>Documents</dt>
                      <dd className="font-medium text-slate-800">{approval.documents}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Submitted</dt>
                      <dd className="font-medium text-slate-800">{approval.submitted}</dd>
                    </div>
                  </dl>
                  <button className="mt-3 w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-brand-600 hover:bg-slate-50">
                    Open profile
                  </button>
                </li>
              ))}
            </ul>
          </DataStateBoundary>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title="Quote summary"
          description="Performance over the last 7 days"
        >
          <div className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Requests" value={data.quoteSummary.totalRequests.toString()} />
            <Stat label="Outstanding" value={data.quoteSummary.outstandingQuotes.toString()} />
            <Stat label="Value submitted" value={data.quoteSummary.totalValue} />
            <Stat label="Approved value" value={`${data.quoteSummary.approvedValue} (${data.quoteSummary.conversionRate})`} />
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-sm font-semibold text-slate-700">Recent quotes</p>
            <DataStateBoundary
              isEmpty={data.quoteSummary.recentQuotes.length === 0}
              emptyTitle="No quotes yet"
              emptyDescription="Submitted quotes will appear here with their status."
            >
              <ul className="space-y-3">
                {data.quoteSummary.recentQuotes.map((quote) => (
                  <li
                    key={quote.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {quote.id} • {quote.amount}
                      </p>
                      <p className="text-xs text-slate-500">
                        {quote.customer} · {quote.service}
                      </p>
                    </div>
                    <StatusChip label={quote.status.label} tone={quote.status.tone} />
                  </li>
                ))}
              </ul>
            </DataStateBoundary>
          </div>
        </SectionCard>

        <SectionCard title="Jobs by status" description="Live distribution across the network">
          <DataStateBoundary
            isEmpty={data.jobsByStatus.length === 0}
            emptyTitle="No jobs tracked"
            emptyDescription="Once activity resumes you will see statuses here."
          >
            <div className="space-y-4">
              {data.jobsByStatus.map((status) => (
                <div key={status.label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{status.label}</span>
                    <span className="text-slate-500">{status.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className={cn('h-full rounded-full', toneToBarColor(status.tone))}
                      style={{ width: `${Math.min(100, status.value)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </DataStateBoundary>
        </SectionCard>
      </div>

      <SectionCard title="Quick actions" description="High-frequency workflows pinned for admins">
        <DataStateBoundary
          isEmpty={data.quickActions.length === 0}
          emptyTitle="No shortcuts configured"
          emptyDescription="Add quick actions to speed up your teams."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {data.quickActions.map((action) => (
              <div key={action.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-sm font-semibold text-slate-800">{action.label}</p>
                <p className="mt-1 text-sm text-slate-500">{action.description}</p>
                <button className="mt-3 inline-flex items-center text-sm font-semibold text-brand-600">
                  {action.action}
                </button>
              </div>
            ))}
          </div>
        </DataStateBoundary>
      </SectionCard>
    </div>
  );
}

const toneBarMap: Record<string, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-brand-500',
  default: 'bg-slate-400',
};

const toneToBarColor = (tone: string = 'default') => toneBarMap[tone] ?? toneBarMap.default;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
