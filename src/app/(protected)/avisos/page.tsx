import { Suspense } from "react";
import AvisosClient from "@/app/(protected)/avisos/components/AvisosClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AvisosPage() {
  return (
    <div className="container mx-auto py-10 px-4 flex flex-col h-full">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Avisos de Validade de Produtos
      </h1>
      <p className="text-gray-500 mb-6">
        Monitore a validade dos produtos e tome ações antes que eles expirem
      </p>

      <Suspense
        fallback={
          <div className="animate-pulse p-6 bg-gray-100 rounded-lg">
            Carregando...
          </div>
        }
      >
        <AvisosClient />
      </Suspense>
    </div>
  );
}
