"use client";
import React, { useState, useEffect } from "react";
import { FilterMatchMode } from "primereact/api";
import {
  DataTable,
  DataTableFilterMeta,
  DataTableSelectionMultipleChangeEvent,
} from "primereact/datatable";
import { ColumnFilterElementTemplateOptions } from "primereact/column";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import axios from "axios";
import { MultiSelect, MultiSelectChangeEvent } from "primereact/multiselect";
import { Skeleton } from "primereact/skeleton";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { Tag } from "primereact/tag";
import {
  setDiasParaVencimento,
  getDiasParaVencimento,
} from "@/app/actions/cookies";
import {
  InputNumber,
  InputNumberValueChangeEvent,
} from "primereact/inputnumber";
import { Calendar } from "primereact/calendar";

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

const calculateQualidade = (
  dataValidade: string,
  diasParaVencimento: number
): string => {
  const hoje = new Date();
  const dataVenc = new Date(dataValidade);
  const diffTime = dataVenc.getTime() - hoje.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "vencido";
  if (diffDays <= diasParaVencimento) return "perto";
  return "excelente";
};

export default function TabelaProdutos() {
  const columns: ColumnMeta[] = [
    { field: "nomeDoProduto", header: "Nome do Produto" },
    { field: "ean", header: "EAN" },
    { field: "loteDoProduto", header: "Lote" },
    { field: "pesoDoProduto", header: "Peso (g)" },
    { field: "quantidadeEmEstoque", header: "Quantidade" },
    { field: "dataDeValidadeDoProduto", header: "Validade" },
    { field: "qualidadeDoProduto", header: "Qualidade" },
  ];
  const [visibleColumns, setVisibleColumns] = useState<ColumnMeta[]>(columns);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    nomeDoProduto: { value: null, matchMode: FilterMatchMode.CONTAINS },
    ean: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
    loteDoProduto: { value: null, matchMode: FilterMatchMode.CONTAINS },
    pesoDoProduto: { value: null, matchMode: FilterMatchMode.EQUALS },
    quantidadeEmEstoque: { value: null, matchMode: FilterMatchMode.EQUALS },
    dataDeValidadeDoProduto: {
      value: null,
      matchMode: FilterMatchMode.DATE_IS,
    },
    qualidadeDoProduto: { value: null, matchMode: FilterMatchMode.EQUALS },
  });
  const [globalFilterValue, setGlobalFilterValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProdutos, setSelectedProdutos] = useState<Produto[] | null>(
    null
  );
  const [diasParaVencimento, setDiasParaVencimentoState] = useState<number>(14);

  useEffect(() => {
    const loadDias = async () => {
      const dias = await getDiasParaVencimento();
      setDiasParaVencimentoState(dias);
    };
    loadDias();
  }, []);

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
    (
      _filters["global"] as { value: string | null; matchMode: FilterMatchMode }
    ).value = value;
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

  const memoizedQualidadeTemplate = React.useCallback(
    (rowData: Produto) => {
      const qualidade = calculateQualidade(
        rowData.dataDeValidadeDoProduto,
        diasParaVencimento
      );
      const config = {
        vencido: {
          severity: "danger",
          icon: "pi pi-times",
          value: "Vencido",
        },
        perto: {
          severity: "warning",
          icon: "pi pi-exclamation-triangle",
          value: `Vence em ${Math.ceil(
            (new Date(rowData.dataDeValidadeDoProduto).getTime() -
              new Date().getTime()) /
              (1000 * 60 * 60 * 24)
          )} dias`,
        },
        excelente: {
          severity: "success",
          icon: "pi pi-check",
          value: "Excelente",
        },
      };

      const tagConfig = config[qualidade as keyof typeof config];

      return (
        <Tag
          severity={tagConfig.severity as "danger" | "warning" | "success"}
          icon={tagConfig.icon}
          value={tagConfig.value}
        />
      );
    },
    [diasParaVencimento]
  );

  const paginatorLeft = (
    <Button type="button" icon="pi pi-refresh" text onClick={handleRefresh} />
  );

  const handleDiasChange = (e: InputNumberValueChangeEvent) => {
    const value = e.value ?? 0;
    if (value >= 0) {
      try {
        setDiasParaVencimento(value);
        setDiasParaVencimentoState(value);
      } catch (error) {
        console.error("Erro ao salvar no cookie:", error);
      }
    }
  };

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
      <div className="flex flex-column">
        <p>Quantos dias você quer ser avisado antes do venvimento?</p>
        <InputNumber
          value={diasParaVencimento}
          onValueChange={handleDiasChange}
          className="w-full"
          min={0}
          placeholder="Digite o número de dias"
          style={{ width: "150px" }}
        />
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

  const dateBodyTemplate = (rowData: Produto) => {
    return new Date(rowData.dataDeValidadeDoProduto).toLocaleDateString();
  };

  const dateFilterTemplate = (options: ColumnFilterElementTemplateOptions) => {
    return (
      <Calendar
        value={options.value}
        onChange={(e) => options.filterCallback(e.value ?? null)}
        dateFormat="dd/mm/yy"
        placeholder="dd/mm/yyyy"
        mask="99/99/9999"
      />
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
          onFilter={(e) => setFilters(e.filters)}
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
            "qualidadeDoProduto",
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
          <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
          <Column
            field="nomeDoProduto"
            header="Nome do Produto"
            filter
            filterPlaceholder="Buscar por nome"
            style={{ minWidth: "12rem" }}
            sortable
          />
          <Column
            field="ean"
            header="EAN"
            filter
            filterPlaceholder="Buscar por EAN"
            style={{ minWidth: "10rem" }}
            sortable
          />
          <Column
            field="loteDoProduto"
            header="Lote"
            filter
            filterPlaceholder="Buscar por lote"
            style={{ minWidth: "8rem" }}
            sortable
          />
          <Column
            field="pesoDoProduto"
            header="Peso (g)"
            dataType="numeric"
            filter
            filterPlaceholder="Buscar por peso"
            style={{ minWidth: "8rem" }}
            sortable
          />
          <Column
            field="quantidadeEmEstoque"
            header="Quantidade"
            dataType="numeric"
            filter
            filterPlaceholder="Buscar por quantidade"
            style={{ minWidth: "8rem" }}
            sortable
          />
          <Column
            field="dataDeValidadeDoProduto"
            header="Validade"
            dataType="date"
            filter
            filterElement={dateFilterTemplate}
            body={dateBodyTemplate}
            style={{ minWidth: "10rem" }}
            sortable
          />
          <Column
            field="qualidadeDoProduto"
            header="Qualidade"
            body={memoizedQualidadeTemplate}
            filter
            filterPlaceholder="Buscar por qualidade"
            style={{ minWidth: "10rem" }}
            sortable
          />
        </DataTable>
      )}
    </div>
  );
}
