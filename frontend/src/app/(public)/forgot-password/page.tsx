import { AuthPageWrapper } from '@/components/public/auth/AuthPageWrapper';
import { ForgotPasswordForm } from '@/components/public/auth/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <AuthPageWrapper
      title="Reset your password"
      subtitle="Enter the email linked to your ServiceHub account and we’ll send you a reset link."
    >
      <ForgotPasswordForm />
    </AuthPageWrapper>
  );
}
