import React, { Suspense } from "react";
import { ProductLogsSideBySide } from "./components/ProductLogsSideBySide";
import { getProductsLogs } from "./actions/productsLogs";

export const dynamic = "force-dynamic";

// O componente de página agora é assíncrono para permitir a busca de dados
export default async function DashboardPage() {
  // Busca os dados iniciais no servidor
  const initialLogs = await getProductsLogs();

  return (
    <div className="container mx-auto py-6 space-y-6">
      <Suspense
        fallback={
          <div className="flex justify-center items-center h-64">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-muted-foreground">
                Carregando dashboard...
              </p>
            </div>
          </div>
        }
      >
        {/* Passa os dados iniciais para o componente cliente */}
        <ProductLogsSideBySide initialLogs={initialLogs} />
      </Suspense>
    </div>
  );
}
