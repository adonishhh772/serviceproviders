import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import { homepageCopy, trustSignals } from '@/data/public/homepage';

export function TrustSection() {
  return (
    <section id="trust" className="bg-white">
      <PublicPageContainer>
        <div className="mb-10 flex flex-col gap-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Trust</p>
          <h2 className="text-3xl font-semibold text-slate-900">{homepageCopy.trustHeading}</h2>
          <p className="text-base text-slate-600">Confidence built into every booking.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {trustSignals.map((signal) => (
            <Card key={signal.id} className="p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <signal.icon className="h-6 w-6" aria-hidden />
              </div>
              <p className="mt-4 text-lg font-semibold text-slate-900">{signal.title}</p>
              <p className="mt-2 text-sm text-slate-600">{signal.description}</p>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}
