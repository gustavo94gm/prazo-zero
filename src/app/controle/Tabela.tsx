import React, { useState, useEffect, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import { DataTable, DataTableFilterMeta, DataTableSelectionMultipleChangeEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { InputSwitch, InputSwitchChangeEvent } from 'primereact/inputswitch';
import { MultiSelect, MultiSelectChangeEvent } from 'primereact/multiselect';
import axios from 'axios';
import { Button } from 'primereact/button';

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
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [filters, setFilters] = useState<DataTableFilterMeta>({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        nomeDoProduto: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        ean: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        loteDoProduto: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
        pesoDoProduto: { value: null, matchMode: FilterMatchMode.EQUALS },
        quantidadeEmEstoque: { value: null, matchMode: FilterMatchMode.EQUALS },
        dataDeValidadeDoProduto: { value: null, matchMode: FilterMatchMode.EQUALS }
    });
    const [loading, setLoading] = useState<boolean>(true);
    const [globalFilterValue, setGlobalFilterValue] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [selectedProdutos, setSelectedProdutos] = useState<Produto[] | null>(null);
    const [rowClick] = useState<boolean>(false);

    const columns: ColumnMeta[] = [
        { field: 'nomeDoProduto', header: 'Nome do Produto' },
        { field: 'ean', header: 'EAN' },
        { field: 'loteDoProduto', header: 'Lote do Produto' },
        { field: 'pesoDoProduto', header: 'Peso do Produto (g)' },
        { field: 'quantidadeEmEstoque', header: 'Quantidade em Estoque' },
        { field: 'dataDeValidadeDoProduto', header: 'Data de Validade' }
    ];
    const [visibleColumns, setVisibleColumns] = useState<ColumnMeta[]>(columns);
    const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;

    useEffect(() => {
        const controller = new AbortController();

        async function fetchData() {
            try {
                const response = await axios.get('/api/supabase/getProdutos', {
                    signal: controller.signal,
                });
                setProdutos(response.data);
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    if (error.code === 'ERR_CANCELED') {
                        console.log('Requisição cancelada');
                    } else {
                        setError(error.message);
                    }
                } else {
                    setError('Ocorreu um erro desconhecido.');
                }
            } finally {
                setLoading(false);
            }
        }

        fetchData();

        return () => {
            controller.abort();
        };
    }, []);

    const memoizedProdutos = useMemo(() => produtos, [produtos]);

    const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        let _filters = { ...filters };

        (_filters['global'] as any).value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const onColumnToggle = (event: MultiSelectChangeEvent) => {
        let selectedColumns = event.value as ColumnMeta[];
        let orderedSelectedColumns = columns.filter((col) => selectedColumns.some((sCol) => sCol.field === col.field));

        setVisibleColumns(orderedSelectedColumns);
    };

    const renderHeader = () => {
        return (
            <div className="flex justify-content-between">
                <MultiSelect
                    value={visibleColumns}
                    options={columns}
                    optionLabel="header"
                    onChange={onColumnToggle}
                    className="w-full sm:w-20rem"
                    display="chip"
                    placeholder="Selecione as colunas"
                />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Busque por alguma informação" />
                </span>
            </div>
        );
    };

    const header = renderHeader();

    return (
        <>
            <div className="flex justify-content-center align-items-center mb-4 gap-2">
                <label htmlFor="input-rowclick">Nome dos produtos selecionados:</label>
                <p>
                    {selectedProdutos?.map((produto) => produto.nomeDoProduto).join(', ') || 'Nenhum produto selecionado.'}
                </p>
            </div>
            {loading && <p>Carregando...</p>}
            {error && <p>Erro: {error}</p>}
            {!loading && !error && (
                <DataTable
                    resizableColumns
                    showGridlines
                    scrollable
                    stateStorage="session"
                    stateKey="dt-state-demo-local"
                    scrollHeight="50%"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} produtos"
                    paginator
                    paginatorLeft={paginatorLeft}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    rows={10}
                    rowsPerPageOptions={[10, 25, 50, 100]}
                    stripedRows
                    columnResizeMode="expand"
                    removableSort
                    sortField="dataDeValidadeDoProduto"
                    sortOrder={1}
                    value={memoizedProdutos}
                    dataKey="id"
                    filters={filters}
                    filterDisplay="row"
                    loading={loading}
                    globalFilterFields={['nomeDoProduto', 'ean', 'loteDoProduto', 'pesoDoProduto', 'quantidadeEmEstoque', 'dataDeValidadeDoProduto']}
                    header={header}
                    emptyMessage="Nenhum produto encontrado."
                    selectionMode={rowClick ? null : 'multiple'}
                    selection={selectedProdutos!}
                    onSelectionChange={(e: DataTableSelectionMultipleChangeEvent<Produto[]>) => setSelectedProdutos(e.value)}
                >
                    {!rowClick && <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>}
                    {visibleColumns.map((col) => {
                        if (col.field === 'dataDeValidadeDoProduto') {
                            return (
                                <Column
                                    key={col.field}
                                    field={col.field}
                                    header={col.header}
                                    filter
                                    filterPlaceholder={`Pesquise por ${col.header.toLowerCase()}`}
                                    sortable
                                    className="min-w-96"
                                    body={(rowData: Produto) => new Date(rowData.dataDeValidadeDoProduto).toLocaleDateString()}
                                />
                            );
                        } else {
                            return (
                                <Column
                                    key={col.field}
                                    field={col.field}
                                    header={col.header}
                                    filter
                                    filterPlaceholder={`Pesquise por ${col.header.toLowerCase()}`}
                                    sortable
                                    className="min-w-96"
                                />
                            );
                        }
                    })}
                </DataTable>
            )}
        </>
    );
}