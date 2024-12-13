"use client";

import * as Typography from "@/app/components/Typography";
import { Card } from "primereact/card";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function CheckEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-r from-[#0C1326] to-emerald-900">
      <Card className="w-full max-w-md">
        <div className="text-center space-y-4">
          <Typography.H1>Verifique seu Email</Typography.H1>
          <Typography.P>
            Enviamos um link de acesso para {email}. Por favor, verifique sua
            caixa de entrada e spam e siga as instruções do e-mail.
          </Typography.P>
          <Typography.P className="text-sm">
            Você já pode fechar esta página e acessar o sistema através do link
            enviado.
          </Typography.P>
          <div className="mt-6">
            <Link
              href="/sign-in"
              className="text-emerald-600 hover:text-emerald-700 underline"
            >
              Voltar para o login
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
