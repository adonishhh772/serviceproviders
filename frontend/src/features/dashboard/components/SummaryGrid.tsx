import { KPIStatCard } from '@/components/shared/KPIStatCard';
import { KPIItem } from '@/features/dashboard/types';
import { cn } from '@/lib/utils/cn';

interface Props {
  items: KPIItem[];
  columns?: 1 | 2 | 3 | 4;
}

const columnMap: Record<NonNullable<Props['columns']>, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
};

export function SummaryGrid({ items, columns = 4 }: Props) {
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', columnMap[columns])}>
      {items.map((item) => (
        <KPIStatCard key={item.label} {...item} />
      ))}
    </div>
  );
}
