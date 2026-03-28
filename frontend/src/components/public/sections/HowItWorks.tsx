import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import { homepageCopy, howItWorks } from '@/data/public/homepage';

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-slate-50">
      <PublicPageContainer>
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">How it works</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-900">Simple, guided booking</h2>
          <p className="mt-3 text-base text-slate-600">{homepageCopy.stepsIntro}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {howItWorks.map((step, index) => (
            <Card key={step.id} className="flex flex-col gap-4 p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-lg font-semibold text-brand-600 shadow-sm shadow-slate-900/5">
                {index + 1}
              </span>
              <p className="text-lg font-semibold text-slate-900">{step.title}</p>
              <p className="text-sm text-slate-600">{step.description}</p>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}
