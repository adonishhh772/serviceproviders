import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import { homepageCopy, serviceCategories } from '@/data/public/homepage';
import { cn } from '@/lib/utils/cn';

export function CategoryGrid() {
  return (
    <section id="services" className="bg-white">
      <PublicPageContainer>
        <header className="mb-10 flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            Services
          </p>
          <h2 className="text-3xl font-semibold text-slate-900">{homepageCopy.categoriesHeading}</h2>
          <p className="max-w-2xl text-base text-slate-600">
            Explore our highest demand categories. Every category includes verified pros with clear
            arrival windows and live updates.
          </p>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          {serviceCategories.map((category) => (
            <Card key={category.id} className="p-6">
              <div className="flex items-center gap-4">
                <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl text-xl', category.accent)}>
                  <category.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-slate-900">{category.name}</p>
                  <p className="text-sm text-slate-500">{category.startingPrice}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600">{category.description}</p>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}
