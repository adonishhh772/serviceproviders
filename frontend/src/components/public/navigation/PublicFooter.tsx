import { footerLinks } from '@/data/public/homepage';
import { PublicPageContainer } from '@/components/public/layout/PublicPageContainer';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <PublicPageContainer className="grid gap-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white">
              SH
            </span>
            ServiceHub
          </div>
          <p className="mt-4 max-w-xs text-sm text-slate-500">
            Book trusted local professionals across the UK. Pricing clarity, vetted experts, and a
            concierge team that keeps you updated from booking to completion.
          </p>
        </div>
        <FooterColumn title="Services" items={footerLinks.services} />
        <FooterColumn title="Company" items={footerLinks.company} />
        <FooterColumn title="Support" items={footerLinks.support} />
      </PublicPageContainer>
      <div className="border-t border-slate-100 bg-slate-50">
        <PublicPageContainer className="flex flex-col items-start gap-4 py-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} ServiceHub. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            {footerLinks.social.map((item) => (
              <a key={item.label} href={item.href} className="hover:text-slate-900">
                {item.label}
              </a>
            ))}
          </div>
        </PublicPageContainer>
      </div>
    </footer>
  );
}

type FooterColumnProps = {
  title: string;
  items: string[];
};

function FooterColumn({ title, items }: FooterColumnProps) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <ul className="mt-4 space-y-2 text-sm text-slate-500">
        {items.map((item) => (
          <li key={item}>
            <a href="#" className="hover:text-slate-900">
              {item}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
