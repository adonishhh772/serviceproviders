import { StatusChip } from '@/components/shared/StatusChip';
import { StatusTone } from '@/types/status';

export type SummaryItem = {
  label: string;
  value: string;
  description?: string;
  tone?: StatusTone;
};

export function SummaryStrip({ items }: { items: SummaryItem[] }) {
  return (
    <div className="grid gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-slate-500">{item.label}</p>
          <div className="text-2xl font-semibold text-slate-900">{item.value}</div>
          {item.description &&
            (item.tone ? (
              <StatusChip label={item.description} tone={item.tone} />
            ) : (
              <p className="text-xs text-slate-500">{item.description}</p>
            ))}
        </div>
      ))}
    </div>
  );
}
