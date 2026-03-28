import { AuthPageWrapper } from '@/components/public/auth/AuthPageWrapper';
import { RegisterForm } from '@/components/public/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <AuthPageWrapper
      title="Create your ServiceHub account"
      subtitle="Save your preferences, book faster, and access real-time updates for every service."
    >
      <RegisterForm />
    </AuthPageWrapper>
  );
}
