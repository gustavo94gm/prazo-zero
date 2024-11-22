"use client";

import ForgotPasswordForm from "@/app/components/auth/ForgotPasswordForm";
import * as Typography from "@/app/components/Typography";
import { Card } from "primereact/card";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-r from-[#0C1326] to-emerald-900">
      <Card className="w-full max-w-md">
        <div className="text-center space-y-8 pb-5">
          <Typography.H1>Esqueceu sua senha?</Typography.H1>
          <Typography.P>
            Digite seu email abaixo para receber um link de redefinição de senha
          </Typography.P>
        </div>
        <ForgotPasswordForm />
      </Card>
    </div>
  );
}
