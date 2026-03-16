interface Props {
  label: string;
  value: string;
  subtext?: string;
  trend?: { value: string; positive?: boolean };
}

export function KPIStatCard({ label, value, subtext, trend }: Props) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-100 bg-white p-4 shadow-card">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="mt-2 text-2xl font-semibold text-slate-900">{value}</span>
      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
        {trend && (
          <span
            className={trend.positive ? 'text-emerald-600' : 'text-rose-600'}
          >
            {trend.value}
          </span>
        )}
        {subtext && <span>{subtext}</span>}
      </div>
    </div>
  );
}
