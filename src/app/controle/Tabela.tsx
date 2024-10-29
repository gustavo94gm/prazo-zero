import React, { useState, useEffect, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import { DataTable, DataTableFilterMeta, DataTableSelectionMultipleChangeEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { InputSwitch, InputSwitchChangeEvent } from 'primereact/inputswitch';
import { getProdutos } from "../api/supabase/getProdutos/route";
import axios from 'axios';

interface Produto {
    id: string;
    nomeDoProduto: string;
    ean: string;
    loteDoProduto: string;
    pesoDoProduto: number;
    quantidadeEmEstoque: number;
    dataDeValidadeDoProduto: string;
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
    const [rowClick, setRowClick] = useState<boolean>(true);

    useEffect(() => {
        const controller = new AbortController();
        const signal = controller.signal;

        async function fetchData() {
            try {
                const response = await getProdutos(signal);
                setProdutos(response);
            } catch (error) {
                if (axios.isCancel(error)) {
                    console.log('Request canceled', error.message);
                } else {
                    setError((error as Error).message);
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

    const renderHeader = () => {
        return (
            <div className="flex justify-content-end">
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Keyword Search" />
                </span>
            </div>
        );
    };

    const header = renderHeader();

    return (
        <>
            <div className="flex justify-content-center align-items-center mb-4 gap-2">
                <InputSwitch inputId="input-rowclick" checked={rowClick} onChange={(e: InputSwitchChangeEvent) => setRowClick(e.value!)} />
                <label htmlFor="input-rowclick">Row Click</label>
            </div>
            {loading && <p>Carregando...</p>}
            {error && <p>Erro: {error}</p>}
            {
                !loading && !error && (
                    <DataTable removableSort sortField="dataDeValidadeDoProduto" sortOrder={1} value={memoizedProdutos} paginator rows={10} dataKey="id" filters={filters} filterDisplay="row" loading={loading}
                        globalFilterFields={['nomeDoProduto', 'ean', 'loteDoProduto', 'pesoDoProduto', 'quantidadeEmEstoque', 'dataDeValidadeDoProduto']} header={header} emptyMessage="No products found."
                        selectionMode={rowClick ? null : 'multiple'} selection={selectedProdutos!} onSelectionChange={(e: DataTableSelectionMultipleChangeEvent<Produto[]>) => setSelectedProdutos(e.value)}>
                        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                        <Column field="nomeDoProduto" header="Nome do Produto" filter filterPlaceholder="Pesquise pelo nome" sortable style={{ width: '25%' }}></Column>
                        <Column field="ean" header="EAN" filter filterPlaceholder="Pesquise pelo EAN" sortable style={{ width: '25%' }}></Column>
                        <Column field="loteDoProduto" header="Lote do Produto" filter filterPlaceholder="Pesquise pelo lote" sortable style={{ width: '25%' }}></Column>
                        <Column field="pesoDoProduto" header="Peso do Produto (g)" filter filterPlaceholder="Pesquise pelo peso" sortable style={{ width: '25%' }}></Column>
                        <Column field="quantidadeEmEstoque" header="Quantidade em Estoque" filter filterPlaceholder="Pesquise pela quantidade" sortable style={{ width: '25%' }}></Column>
                        <Column field="dataDeValidadeDoProduto" header="Data de Validade" filter filterPlaceholder="Search by date" sortable style={{ width: '25%' }} body={(rowData) => new Date(rowData.dataDeValidadeDoProduto).toLocaleDateString()}></Column>
                    </DataTable>
                )
            }
        </>
    )
};