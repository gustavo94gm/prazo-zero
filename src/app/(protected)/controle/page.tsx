import { Suspense } from "react";
import { TableSkeleton } from "./components/table-skeleton";
import { RealtimeDataTable } from "./components/RealtimeDataTable";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function ControleDeValidade() {
  return (
    <div className="container mx-auto py-10">
      <Suspense fallback={<TableSkeleton />}>
        <RealtimeDataTable />
      </Suspense>
    </div>
  );
}
