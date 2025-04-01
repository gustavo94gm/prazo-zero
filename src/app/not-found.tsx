import React from "react";
import Link from "next/link";
import * as Typography from "@/app/components/Typography";

export default function NotFound(): React.ReactElement {
  return (
    <main className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <Typography.H2 className="text-[#10b981]">404</Typography.H2>
        <Typography.H1 className="mt-4 text-gray-900">
          Página Não Encontrada
        </Typography.H1>
        <Typography.P className="mt-6 text-gray-600">
          Desculpe, a página que você está tentando acessar não existe ou foi
          reconfigurada
        </Typography.P>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link href="/home">
            <button className="rounded-md px-3.5 py-2.5 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
              Volte Para a Página Inicial
            </button>
          </Link>
          <Link legacyBehavior href="/suporte">
            <a className="text-sm font-semibold text-gray-900">
              Contate o suporte <span aria-hidden="true">&rarr;</span>
            </a>
          </Link>
        </div>
      </div>
    </main>
  );
}
