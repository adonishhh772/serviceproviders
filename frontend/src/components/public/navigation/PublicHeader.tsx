import Link from 'next/link';
import { publicNavLinks } from '@/data/public/homepage';
import { AccountMenu } from '@/components/public/navigation/AccountMenu';

type Props = {
  isAuthenticated?: boolean;
};

export function PublicHeader({ isAuthenticated }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-4 lg:px-0">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white">
            SH
          </span>
          <div className="text-left">
            <span className="block text-base">ServiceHub</span>
            <span className="text-xs font-normal text-slate-500">Home services marketplace</span>
          </div>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          {publicNavLinks.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-slate-900">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <AccountMenu />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full px-4 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-50 md:inline-block"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-500/30 hover:bg-brand-500"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
