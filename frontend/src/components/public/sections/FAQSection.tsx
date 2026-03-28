import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import { faqItems, homepageCopy } from '@/data/public/homepage';

export function FAQSection() {
  return (
    <section id="faq" className="bg-white">
      <PublicPageContainer>
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">FAQ</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-900">{homepageCopy.faqHeading}</h2>
          <p className="mt-3 text-base text-slate-600">
            Quick answers about booking services, coverage, and pricing.
          </p>
        </div>
        <div className="space-y-4">
          {faqItems.map((item) => (
            <Card key={item.id} className="p-6">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between text-left text-lg font-semibold text-slate-900">
                  {item.question}
                  <span className="text-brand-600 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-base text-slate-600">{item.answer}</p>
              </details>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}
