import { AuthPageWrapper } from '@/components/public/auth/AuthPageWrapper';
import { LoginForm } from '@/components/public/auth/LoginForm';

export default function LoginPage() {
  return (
    <AuthPageWrapper
      title="Sign in to track your bookings"
      subtitle="View upcoming appointments, manage addresses, and stay updated with trusted professionals."
    >
      <LoginForm />
    </AuthPageWrapper>
  );
}
