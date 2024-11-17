"use client";

import * as Typography from "@/app/components/Typography";
import { Card } from "primereact/card";
import { useSearchParams } from "next/navigation";

export default function CheckEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center space-y-4">
          <Typography.H1>Verifique seu Email</Typography.H1>
          <Typography.P>
            Enviamos um link de acesso para {email}. Por favor, verifique sua caixa de entrada e spam.
          </Typography.P>
          <Typography.P className="text-sm text-gray-500">
            Você pode fechar esta página e acessar o sistema através do link enviado.
          </Typography.P>
        </div>
      </Card>
    </div>
  );
}