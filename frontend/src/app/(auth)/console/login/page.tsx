import Link from 'next/link';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <LoginForm />
      <p className="text-center text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link href="/console/register" className="font-semibold text-brand-600">
          Create account
        </Link>
      </p>
    </div>
  );
}
