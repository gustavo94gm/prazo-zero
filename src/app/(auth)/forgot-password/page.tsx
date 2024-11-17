"use client";

import ForgotPasswordForm from "@/app/components/auth/ForgotPasswordForm";
import * as Typography from "@/app/components/Typography";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography.H1>Esqueceu sua senha?</Typography.H1>
          <Typography.P>
            Digite seu email abaixo para receber um link de redefinição de senha
          </Typography.P>
        </div>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}