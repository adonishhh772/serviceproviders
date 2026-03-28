import { ServiceCategoryGroup } from '@/data/public/services';
import { Card } from '@/components/ui/card';
import { ServiceAvailabilityCard } from '@/components/public/services/ServiceAvailabilityCard';

type Props = {
  category: ServiceCategoryGroup;
};

export function ServiceCategoryCard({ category }: Props) {
  return (
    <Card className="space-y-5 p-6">
      <header className="flex flex-col gap-2 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xl font-semibold text-slate-900">{category.name}</p>
          <p className="text-sm text-slate-500">{category.summary}</p>
        </div>
        <p className="text-sm font-semibold text-slate-400">
          {category.services.length} popular service{category.services.length > 1 ? 's' : ''}
        </p>
      </header>
      <div className="space-y-4">
        {category.services.map((service) => (
          <ServiceAvailabilityCard key={service.id} categoryId={category.id} service={service} />
        ))}
      </div>
    </Card>
  );
}
