'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { useProductStore, subscribeToProductChanges } from '@/store/useProductStore'
import dynamic from 'next/dynamic'
import { DataTableProps } from './data-table'
import toast from 'react-hot-toast'
import { columns } from './columns'
import { useQuery } from '@tanstack/react-query'
import { getProdutos } from '@/services/produtos'
import { Product } from '@/types/product'
import { Button } from '@/components/ui/button'
import { LuRefreshCw } from 'react-icons/lu'

const DataTable = dynamic<DataTableProps<Product>>(() => 
  import('./data-table').then((mod) => mod.DataTable),
  { 
    ssr: false,
    loading: () => null
  }
)

const getProductsSnapshot = () => useProductStore.getState().products

export function DataTableClient() {
  const [isSyncing, setIsSyncing] = useState(false)
  
  const products = useSyncExternalStore(
    subscribeToProductChanges,
    getProductsSnapshot
  )
  
  const setProducts = useProductStore(state => state.setProducts)
  const initializeRealtime = useProductStore(state => state.initializeRealtimeSubscription)
  const syncProducts = useProductStore(state => state.syncProductsFromDB)
  
  const { data: produtosFromAPI, error } = useQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
    staleTime: Infinity,
  })

  useEffect(() => {
    console.log('Inicializando conexão Realtime')
    const cleanup = initializeRealtime()
    
    return () => {
      cleanup()
    }
  }, [initializeRealtime])

  useEffect(() => {
    if (produtosFromAPI && produtosFromAPI.length > 0 && products.length === 0) {
      console.log(`Dados iniciais recebidos da API: ${produtosFromAPI.length} produtos`)
      setProducts(produtosFromAPI)
    }
  }, [produtosFromAPI, products.length, setProducts])

  const handleSyncProducts = async () => {
    try {
      setIsSyncing(true)
      await syncProducts()
    } catch (error) {
      console.error('Erro ao sincronizar produtos:', error)
      toast.error('Erro ao sincronizar produtos')
    } finally {
      setIsSyncing(false)
    }
  }

  if (error) {
    console.error('Erro ao carregar produtos:', error)
    toast.error("Erro ao carregar produtos")
    return null
  }

  const updateTime = new Date().toLocaleTimeString();
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Controle de Validade</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {products.length} produtos • Atualizado às {updateTime}
          </span>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSyncProducts}
            disabled={isSyncing}
            className="flex items-center gap-2"
          >
            <LuRefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            Sincronizar
          </Button>
        </div>
      </div>
      
      <DataTable
        columns={columns}
        data={products}
        setData={setProducts}
      />
    </div>
  )
} 