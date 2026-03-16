import { ReactNode } from 'react';
import Link from 'next/link';
import '@/app/globals.css';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-between bg-gradient-to-b from-brand-600 to-brand-500 px-12 py-10 text-white lg:flex">
        <div>
          <Link href="/" className="text-2xl font-semibold">
            ServiceHub
          </Link>
          <p className="mt-6 max-w-md text-base text-brand-50">
            Manage service jobs, provider networks, and quotes from a single premium dashboard.
          </p>
        </div>
        <p className="text-sm text-brand-100">© {new Date().getFullYear()} ServiceHub Operations</p>
      </div>
      <div className="flex w-full flex-1 items-center justify-center bg-slate-50 px-6 py-10 lg:px-16">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
