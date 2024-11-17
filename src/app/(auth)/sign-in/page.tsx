import SignInForm from '@/app/components/auth/SignInForm';
import * as Typography from '@/app/components/Typography';

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography.H1>Entrar</Typography.H1>
          <Typography.P>
            Faça login para acessar sua conta
          </Typography.P>
        </div>
        <SignInForm />
      </div>
    </div>
  );
}