"use client";

import ResetPasswordForm from "@/app/components/auth/ResetPasswordForm";
import * as Typography from "@/app/components/Typography";
import { Card } from "primereact/card";

export default function UpdatePasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-r from-[#0C1326] to-emerald-900">
      <div className="w-full max-w-md">
        <Card className="w-full max-w-md">
          <div className="text-center pb-5">
            <Typography.H1>Redefinir Senha</Typography.H1>
            <Typography.P>Digite sua nova senha abaixo</Typography.P>
          </div>
          <ResetPasswordForm />
        </Card>
      </div>
    </div>
  );
}
