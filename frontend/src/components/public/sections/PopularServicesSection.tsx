'use client';

import { useQuery } from '@tanstack/react-query';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import { homepageCopy, popularServices } from '@/data/public/homepage';

export function PopularServicesSection() {
  const { data } = useQuery({
    queryKey: ['public-popular-services'],
    queryFn: async () => popularServices,
    initialData: popularServices,
  });

  return (
    <section id="popular-services" className="bg-slate-50">
      <PublicPageContainer>
        <header className="mb-10 flex flex-col gap-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            Popular services
          </p>
          <h2 className="text-3xl font-semibold text-slate-900">{homepageCopy.servicesHeading}</h2>
          <p className="text-base text-slate-600">
            High-intent services that drive most bookings on ServiceHub.
          </p>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          {data?.map((service) => (
            <Card key={service.id} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold text-slate-900">{service.title}</p>
                  <p className="text-sm text-slate-500">{service.duration}</p>
                </div>
                <span className="text-sm font-semibold text-brand-600">{service.priceFrom}</span>
              </div>
              <p className="mt-4 text-sm text-slate-600">{service.summary}</p>
              <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                <span>Rating {service.rating.toFixed(1)} ★</span>
                <button className="font-semibold text-brand-600 hover:text-brand-500">
                  Request quote →
                </button>
              </div>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}
