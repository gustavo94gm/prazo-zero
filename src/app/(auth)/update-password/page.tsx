"use client";

import ResetPasswordForm from "@/app/components/auth/ResetPasswordForm";
import * as Typography from "@/app/components/Typography";

export default function UpdatePasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography.H1>Redefinir Senha</Typography.H1>
          <Typography.P>
            Digite sua nova senha abaixo
          </Typography.P>
        </div>
        <ResetPasswordForm />
      </div>
    </div>
  );
}