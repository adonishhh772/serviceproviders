import Link from 'next/link';
import { ServiceAvailability } from '@/data/public/services';
import { Card } from '@/components/ui/card';
import { ServiceBadge } from '@/components/public/services/ServiceBadge';

type Props = {
  categoryId: string;
  service: ServiceAvailability;
};

export function ServiceAvailabilityCard({ service, categoryId }: Props) {
  return (
    <Card className="flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-lg font-semibold text-slate-900">{service.title}</p>
          <p className="text-sm text-slate-500">{service.description}</p>
        </div>
        <div className="text-right text-sm font-semibold text-slate-900">{service.startingPrice}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <ServiceBadge type={service.bookingMode} />
        {service.isSameDay && <ServiceBadge type="same-day" />}
        {service.isEmergency && <ServiceBadge type="emergency" />}
      </div>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-slate-500">Vetted pros with live tracking & support.</p>
        <Link
          href={`/services/${categoryId}/${service.slug}`}
          className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500"
        >
          View & book
        </Link>
      </div>
    </Card>
  );
}
