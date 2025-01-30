import { create } from 'zustand'
import { createClient } from '@/app/lib/supabase/client'
import { calculateDaysUntilExpiration } from '@/utils/dateUtils'

const ALERT_DAYS_KEY = 'alert-days-config'
const DEFAULT_ALERT_DAYS = 14

// Função para obter os dias de alerta do localStorage
const getStoredAlertDays = (): number => {
  try {
    const stored = localStorage.getItem(ALERT_DAYS_KEY)
    return stored ? Number(stored) : DEFAULT_ALERT_DAYS
  } catch {
    return DEFAULT_ALERT_DAYS
  }
}

interface Product {
  id: number
  nomeDoProduto: string
  dataDeValidadeDoProduto: string
  loteDoProduto: string
  quantidadeEmEstoque: number
  ean: string
  pesoDoProduto: number
  dataDeCadastro: string
}

interface ProductWithStatus extends Product {
  status: 'normal' | 'near_expiration' | 'expired'
  daysUntilExpiration?: number
}

interface ProductStore {
  products: ProductWithStatus[]
  notifications: {
    nearExpiration: ProductWithStatus[]
    expired: ProductWithStatus[]
  }
  alertDays: number
  setProducts: (products: Product[]) => void
  updateProductStatus: () => void
  setAlertDays: (days: number) => void
  initializeRealtimeSubscription: () => () => void
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  notifications: {
    nearExpiration: [],
    expired: []
  },
  alertDays: getStoredAlertDays(),
  setAlertDays: (days: number) => {
    console.log('Atualizando dias de alerta para:', days)
    localStorage.setItem(ALERT_DAYS_KEY, days.toString())
    set({ alertDays: days })
    get().updateProductStatus()
  },
  initializeRealtimeSubscription: () => {
    const supabase = createClient()
    
    // Busca inicial dos produtos uma única vez
    const fetchInitialProducts = async () => {
      try {
        const { data: products, error } = await supabase
          .from('miniMercadoEAcougueOliveira')
          .select('*')
        
        if (error) throw error
        if (products) get().setProducts(products)
        
      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
      }
    }

    // Configuração do canal WebSocket
    const channel = supabase
      .channel('produtos-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'miniMercadoEAcougueOliveira'
        },
        (payload) => {
          const currentProducts = [...get().products]
          
          switch (payload.eventType) {
            case 'INSERT':
              get().setProducts([...currentProducts, payload.new as Product])
              break
            case 'UPDATE':
              get().setProducts(
                currentProducts.map(p => p.id === payload.new.id ? payload.new as Product : p)
              )
              break
            case 'DELETE':
              get().setProducts(
                currentProducts.filter(p => p.id !== payload.old.id)
              )
              break
          }
        }
      )
      .subscribe()

    // Carrega dados iniciais apenas uma vez
    fetchInitialProducts()

    return () => supabase.removeChannel(channel)
  },
  setProducts: (products) => {
    const { alertDays } = get()
    
    const productsWithStatus = products.map(product => {
      try {
        if (!product.nomeDoProduto || !product.dataDeValidadeDoProduto) {
          return { ...product, status: 'normal' as const }
        }

        const daysUntilExpiration = calculateDaysUntilExpiration(product.dataDeValidadeDoProduto)
        let status: 'normal' | 'near_expiration' | 'expired' = 'normal'

        if (daysUntilExpiration < 0) {
          status = 'expired'
        } else if (daysUntilExpiration <= alertDays) {
          status = 'near_expiration'
        }

        return {
          ...product,
          status,
          daysUntilExpiration
        }
      } catch (error) {
        console.error('Erro ao processar produto:', error)
        return { ...product, status: 'normal' as const }
      }
    })

    set({ products: productsWithStatus })
    get().updateProductStatus()
  },
  updateProductStatus: () => {
    const { products, alertDays } = get()
    
    const notifications = products.reduce<{
      nearExpiration: ProductWithStatus[]
      expired: ProductWithStatus[]
    }>(
      (acc, product) => {
        const daysUntilExpiration = calculateDaysUntilExpiration(product.dataDeValidadeDoProduto)

        if (daysUntilExpiration < 0) {
          acc.expired.push({
            ...product,
            status: 'expired',
            daysUntilExpiration
          })
        } else if (daysUntilExpiration <= alertDays) {
          acc.nearExpiration.push({
            ...product,
            status: 'near_expiration',
            daysUntilExpiration
          })
        }

        return acc
      },
      { nearExpiration: [], expired: [] }
    )

    notifications.nearExpiration.sort((a, b) => 
      (a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0)
    )
    
    notifications.expired.sort((a, b) => 
      (b.daysUntilExpiration || 0) - (a.daysUntilExpiration || 0)
    )

    console.log('Resumo das notificações:', {
      produtosProximosAoVencimento: notifications.nearExpiration.map(p => ({
        nome: p.nomeDoProduto,
        diasAteVencer: p.daysUntilExpiration,
        diasDeAlerta: alertDays,
        status: p.status
      })),
      totalProdutosVencidos: notifications.expired.length,
      totalProdutosProximosAoVencimento: notifications.nearExpiration.length
    })

    set({ notifications })
  }
})) 