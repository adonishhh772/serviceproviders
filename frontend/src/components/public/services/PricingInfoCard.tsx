import { Card } from '@/components/ui/card';

type Props = {
  title: string;
  items: { label: string; description: string }[];
};

export function PricingInfoCard({ title, items }: Props) {
  return (
    <Card className="space-y-4 p-6">
      <div>
        <p className="text-lg font-semibold text-slate-900">{title}</p>
        <p className="text-sm text-slate-500">Transparent breakdown for peace of mind.</p>
      </div>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.label} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <p className="text-sm font-semibold text-slate-900">{item.label}</p>
            <p className="text-sm text-slate-600">{item.description}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
