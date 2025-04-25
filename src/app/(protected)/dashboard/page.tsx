import React, { Suspense } from "react";
import { ProductLogsTimeline } from "./components/ProductLogsTimeline";
import { ProductLogsSideBySide } from "./components/ProductLogsSideBySide";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function DashboardPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <Suspense
        fallback={
          <div className="flex justify-center items-center h-64">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-gray-700">Carregando dashboard...</p>
            </div>
          </div>
        }
      >
        <ProductLogsSideBySide />
        <ProductLogsTimeline />
      </Suspense>
    </div>
  );
}
