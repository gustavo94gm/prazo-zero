import SignUpForm from '@/app/components/auth/SignUpForm';
import * as Typography from '@/app/components/Typography';

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography.H1>Criar Conta</Typography.H1>
          <Typography.P>
            Crie sua conta para começar a usar o sistema
          </Typography.P>
        </div>
        <SignUpForm />
      </div>
    </div>
  );
}