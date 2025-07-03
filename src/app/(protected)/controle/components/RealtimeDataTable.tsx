"use client";

import dynamic from "next/dynamic";
import { useRealtimeData } from "@/hooks/useRealtimeData";
import { columns, type Produto } from "./columns";
import { useState, useMemo } from "react";

const DataTable = dynamic(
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
      ) as Produto[], // Casting para o tipo correto
    [data, searchTerm]
  );

  if (isLoading) {
    return <div>Carregando dados...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Dados em Tempo Real</h2>
      <DataTable
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={columns as any}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data={filteredData as any}
        setData={() => {}}
      />
    </div>
  );
}
