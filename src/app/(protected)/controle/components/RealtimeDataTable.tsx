"use client";

import dynamic from "next/dynamic";
import { useRealtimeData } from "@/hooks/useRealtimeData";
import { DataTableProps } from "./data-table";
import { columns } from "./columns";
import type { Product } from "@/types/product";
import { useState, useMemo } from "react";

const DataTable = dynamic<DataTableProps<Product>>(
  () => import("./data-table").then((mod) => mod.DataTable),
  { ssr: false, loading: () => <div>Carregando dados...</div> }
);

export function RealtimeDataTable() {
  const [searchTerm] = useState("");

  const { data, isLoading } = useRealtimeData();
  const filteredData = useMemo(
    () =>
      data.filter((item) =>
        (item.nome_do_produto || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      ),
    [data, searchTerm]
  );

  if (isLoading) {
    return <div>Carregando dados...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Dados em Tempo Real</h2>
      <DataTable columns={columns} data={filteredData} setData={() => {}} />
    </div>
  );
}
