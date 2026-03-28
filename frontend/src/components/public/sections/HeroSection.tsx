import { homepageCopy } from '@/data/public/homepage';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { PostcodeSearchForm } from '@/components/public/forms/PostcodeSearchForm';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <PublicPageContainer className="flex flex-col items-center text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
          {homepageCopy.hero.eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
          {homepageCopy.hero.title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">{homepageCopy.hero.subtitle}</p>
        <div className="mt-10 w-full">
          <PostcodeSearchForm />
        </div>
        <p className="mt-6 text-sm font-medium text-slate-500">{homepageCopy.hero.usp}</p>
      </PublicPageContainer>
    </section>
  );
}
