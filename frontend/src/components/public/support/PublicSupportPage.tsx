import Link from 'next/link';
import { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';
import { Card } from '@/components/ui/card';
import {
  helpTopics,
  quickActions,
  supportChannels,
  supportFaqs,
  supportHeroCopy,
} from '@/data/public/support';
import { cn } from '@/lib/utils/cn';

export function PublicSupportPage() {
  return (
    <div className="bg-slate-50">
      <HeroSection />
      <QuickActionsSection />
      <SupportChannelsSection />
      <HelpTopicsSection />
      <FAQSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="bg-slate-900 text-white">
      <PublicPageContainer className="space-y-10 py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-100">
              {supportHeroCopy.eyebrow}
            </p>
            <h1 className="text-4xl font-semibold text-white">{supportHeroCopy.title}</h1>
            <p className="text-base text-slate-100">{supportHeroCopy.description}</p>
            <div className="flex flex-wrap gap-3">
              {supportHeroCopy.ctas.map((cta) => (
                <HeroCta key={cta.label} href={cta.href} variant={cta.variant}>
                  {cta.label}
                </HeroCta>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/10 p-8 shadow-lg shadow-black/10">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-100">For urgent issues</p>
            <p className="mt-2 text-2xl font-semibold text-white">Direct line to operations</p>
            <p className="mt-3 text-sm text-slate-100">
              Gas leak? Burst pipe? Electrical failure? Call us immediately and we&apos;ll dispatch the right
              vetted professional while keeping you updated.
            </p>
            <a
              href="tel:+44800111222"
              className="mt-6 inline-flex items-center gap-2 text-2xl font-semibold text-white"
            >
              0800 111 222
            </a>
            <p className="mt-1 text-xs uppercase tracking-wide text-slate-200">24/7 nationwide coverage</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {supportHeroCopy.stats.map((stat) => (
            <div key={stat.label} className="rounded-3xl border border-white/15 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-200">{stat.label}</p>
              <p className="text-3xl font-semibold text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}

type HeroCtaProps = {
  href: string;
  variant: 'primary' | 'secondary';
  children: ReactNode;
};

function HeroCta({ href, variant, children }: HeroCtaProps) {
  const className = cn(
    'rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900',
    variant === 'primary'
      ? 'bg-brand-500 text-white hover:bg-brand-400 focus-visible:ring-brand-300'
      : 'border border-white/30 text-white hover:bg-white/10 focus-visible:ring-white'
  );
  const isInternal = href.startsWith('/');
  if (isInternal) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function QuickActionsSection() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <PublicPageContainer className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Self-serve</p>
          <h2 className="text-3xl font-semibold text-slate-900">Quick actions</h2>
          <p className="mt-2 text-sm text-slate-500">
            Manage the most common customer requests directly in your dashboard. No waiting, no ticket numbers.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => (
            <Card key={action.id} className="flex h-full flex-col justify-between p-6">
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-slate-900">{action.title}</h3>
                <p className="text-sm text-slate-600">{action.description}</p>
              </div>
              <div className="pt-6">
                <ActionLink href={action.href}>{action.actionLabel}</ActionLink>
              </div>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}

function SupportChannelsSection() {
  return (
    <section className="bg-slate-50">
      <PublicPageContainer className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Concierge team</p>
          <h2 className="text-3xl font-semibold text-slate-900">Talk to a person</h2>
          <p className="mt-2 text-sm text-slate-500">
            Choose the channel that suits your request. Every conversation stays synced with your booking timeline.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {supportChannels.map((channel) => (
            <Card key={channel.id} className="flex h-full flex-col gap-4 p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <channel.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-lg font-semibold text-slate-900">{channel.title}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-500">{channel.availability}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600">{channel.description}</p>
              <div className="mt-auto">
                <ActionLink href={channel.actionHref}>{channel.actionLabel}</ActionLink>
                {channel.footnote ? (
                  <p className="mt-2 text-xs text-slate-500">{channel.footnote}</p>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}

function HelpTopicsSection() {
  return (
    <section className="border-y border-slate-200 bg-white">
      <PublicPageContainer className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Guides</p>
          <h2 className="text-3xl font-semibold text-slate-900">Need more context?</h2>
          <p className="mt-2 text-sm text-slate-500">
            Browse the most-read articles and direct email contacts depending on what you need help with.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {helpTopics.map((topic) => (
            <Card key={topic.id} className="space-y-4 p-6">
              <div>
                <p className="text-lg font-semibold text-slate-900">{topic.title}</p>
                <p className="mt-2 text-sm text-slate-600">{topic.description}</p>
              </div>
              <div className="space-y-2">
                {topic.links.map((link) => (
                  <ActionLink key={link.label} href={link.href}>
                    {link.label}
                  </ActionLink>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}

function FAQSection() {
  return (
    <section className="bg-slate-50">
      <PublicPageContainer className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">FAQ</p>
          <h2 className="text-3xl font-semibold text-slate-900">Still have questions?</h2>
          <p className="mt-2 text-sm text-slate-500">
            These are the common things customers ask our support team before and after their bookings.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {supportFaqs.map((item) => (
            <Card key={item.id} className="space-y-3 p-6">
              <p className="text-lg font-semibold text-slate-900">{item.question}</p>
              <p className="text-sm text-slate-600">{item.answer}</p>
            </Card>
          ))}
        </div>
      </PublicPageContainer>
    </section>
  );
}

type ActionLinkProps = {
  href: string;
  children: ReactNode;
};

function ActionLink({ href, children }: ActionLinkProps) {
  const className = 'inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-500';
  const icon = <ArrowRight className="h-4 w-4" />;
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className}>
        {children}
        {icon}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
      {icon}
    </a>
  );
}
