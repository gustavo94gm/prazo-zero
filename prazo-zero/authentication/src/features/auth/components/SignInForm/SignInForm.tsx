import { useState } from 'react';
import { GoogleLoginButton } from '@/features/auth/components/GoogleLoginButton';
import { AuthSeparator } from '@/features/auth/components/AuthSeparator';
import { EmailLoginForm } from '@/features/auth/components/EmailLoginForm';
import { LoginMethodSelector } from '@/features/auth/components/LoginMethodSelector';

interface SignInFormProps {
  onNavigateToSignUp: () => void;
}

export function SignInForm({ onNavigateToSignUp }: SignInFormProps) {
  const [currentStep, setCurrentStep] = useState<'email' | 'method'>('email');
  const [userEmail, setUserEmail] = useState('');

  const handleEmailSubmitted = (email: string) => {
    setUserEmail(email);
    setCurrentStep('method');
  };

  const handleBackToEmail = () => {
    setCurrentStep('email');
    setUserEmail('');
  };

  return (
    <div className='flex flex-col space-y-6'>
      <GoogleLoginButton />
      <AuthSeparator />

      {currentStep === 'email' ? (
        <EmailLoginForm
          onEmailSubmitted={handleEmailSubmitted}
          onNavigateToSignUp={onNavigateToSignUp}
        />
      ) : (
        <LoginMethodSelector email={userEmail} onBack={handleBackToEmail} />
      )}
    </div>
  );
}
