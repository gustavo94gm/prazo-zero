import React, { useState, useEffect } from "react";
import { FilterMatchMode } from "primereact/api";
import {
  DataTable,
  DataTableFilterMeta,
  DataTableSelectionMultipleChangeEvent,
} from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import axios from "axios";
import { MultiSelect, MultiSelectChangeEvent } from "primereact/multiselect";
import { Skeleton } from "primereact/skeleton";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";

interface Produto {
  id: string;
  nomeDoProduto: string;
  ean: string;
  loteDoProduto: string;
  pesoDoProduto: number;
  quantidadeEmEstoque: number;
  dataDeValidadeDoProduto: string;
}

interface ColumnMeta {
  field: string;
  header: string;
}

export default function TabelaProdutos() {
  const columns: ColumnMeta[] = [
    { field: "nomeDoProduto", header: "Nome do Produto" },
    { field: "ean", header: "EAN" },
    { field: "loteDoProduto", header: "Lote" },
    { field: "pesoDoProduto", header: "Peso (g)" },
    { field: "quantidadeEmEstoque", header: "Quantidade" },
    { field: "dataDeValidadeDoProduto", header: "Validade" },
  ];
  const [visibleColumns, setVisibleColumns] = useState<ColumnMeta[]>(columns);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });
  const [globalFilterValue, setGlobalFilterValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProdutos, setSelectedProdutos] = useState<Produto[] | null>(
    null
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/supabase/getProdutos");
      setProdutos(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    fetchData();
  };

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const _filters = { ...filters };
    (_filters["global"] as { value: string | null; matchMode: FilterMatchMode }).value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  const onColumnToggle = (event: MultiSelectChangeEvent) => {
    const selectedColumns = event.value;
    const orderedSelectedColumns: ColumnMeta[] = columns.filter(
      (col: ColumnMeta) =>
        selectedColumns.some((sCol: ColumnMeta) => sCol.field === col.field)
    );
    setVisibleColumns(orderedSelectedColumns);
  };

  const paginatorLeft = (
    <Button type="button" icon="pi pi-refresh" text onClick={handleRefresh} />
  );

  const header = (
    <div className="flex justify-content-between">
      <div>
        <p>Selecione o que você deseja visualizar na tabela</p>
        <MultiSelect
          value={visibleColumns}
          options={columns}
          optionLabel="header"
          onChange={onColumnToggle}
          className="w-full sm:w-20rem"
          display="chip"
          placeholder="Selecione as colunas"
        />
      </div>
      <div>
        <p>
            Tabela com todos os produtos cadastrados
        </p>
      </div>
      <div className="justify-content-end">
        <IconField iconPosition="left">
          <InputIcon className="pi pi-search" />
          <InputText
            value={globalFilterValue}
            onChange={onGlobalFilterChange}
            placeholder="Pesquisa global"
          />
        </IconField>
      </div>
    </div>
  );

  const loadingTemplate = () => {
    return (
      <div className="grid">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="col-12">
            <div className="flex align-items-center gap-3 mb-2">
              <Skeleton width="3rem" height="2rem" />
              {visibleColumns.map((col, i) => (
                <Skeleton key={i} width="100%" height="2rem" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="card">
      <div className="mb-4">
        <p>
          Produtos selecionados:{" "}
          {selectedProdutos?.map((p) => p.nomeDoProduto).join(", ") || "Nenhum"}
        </p>
      </div>

      {loading ? (
        loadingTemplate()
      ) : (
        <DataTable
          value={produtos}
          filters={filters}
          removableSort
          stateStorage="local"
          stateKey="dt-state-demo-local"
          selectionMode="multiple"
          selection={selectedProdutos!}
          onSelectionChange={(
            e: DataTableSelectionMultipleChangeEvent<Produto[]>
          ) => setSelectedProdutos(e.value)}
          dataKey="id"
          showGridlines
          stripedRows
          sortField="dataDeValidadeDoProduto"
          sortOrder={1}
          scrollable
          scrollHeight="40rem"
          resizableColumns
          globalFilterFields={[
            "nomeDoProduto",
            "ean",
            "loteDoProduto",
            "pesoDoProduto",
            "quantidadeEmEstoque",
            "dataDeValidadeDoProduto",
          ]}
          header={header}
          tableStyle={{ minWidth: "50rem" }}
          loading={false}
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 25, 50]}
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
          currentPageReportTemplate="Mostrando {first} até {last} de {totalRecords} produtos. Você está na página {currentPage} de {totalPages}"
          paginatorLeft={paginatorLeft}
        >
          <Column
            selectionMode="multiple"
            headerStyle={{ width: "3rem" }}
          ></Column>
          {visibleColumns.map((col) => (
            <Column
              key={col.field}
              field={col.field}
              header={col.header}
              sortable
              body={
                col.field === "dataDeValidadeDoProduto"
                  ? (rowData) =>
                      new Date(
                        rowData.dataDeValidadeDoProduto
                      ).toLocaleDateString()
                  : undefined
              }
            />
          ))}
        </DataTable>
      )}
    </div>
  );
}
