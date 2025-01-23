import { create } from 'zustand'
import { differenceInDays } from 'date-fns'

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
  setProducts: (products) => {
    const { alertDays } = get()
    console.log('Processando produtos com dias de alerta:', alertDays)
    
    const productsWithStatus = products.map(product => {
      try {
        if (!product.nomeDoProduto || !product.dataDeValidadeDoProduto) {
          console.warn('Produto com campos faltando:', product)
          return {
            ...product,
            status: 'normal' as const
          }
        }

        const today = new Date()
        today.setHours(0, 0, 0, 0)
        
        const expirationDate = new Date(product.dataDeValidadeDoProduto)
        expirationDate.setHours(0, 0, 0, 0)

        if (isNaN(expirationDate.getTime())) {
          console.warn(`Data de vencimento inválida para o produto ${product.nomeDoProduto}:`, product.dataDeValidadeDoProduto)
          return {
            ...product,
            status: 'normal' as const
          }
        }

        const daysUntilExpiration = differenceInDays(expirationDate, today)

        let status: 'normal' | 'near_expiration' | 'expired' = 'normal'

        if (daysUntilExpiration < 0) {
          status = 'expired'
        } else if (daysUntilExpiration <= alertDays) {
          status = 'near_expiration'
        }

        console.log(`Status do Produto: ${product.nomeDoProduto}`, {
          diasDeAlerta: alertDays,
          diasAteVencer: daysUntilExpiration,
          status,
          dataVencimento: product.dataDeValidadeDoProduto,
          vaiVencerEmBreve: daysUntilExpiration <= alertDays && daysUntilExpiration >= 0
        })

        return {
          ...product,
          status,
          daysUntilExpiration
        }
      } catch (error) {
        console.error(`Erro ao processar produto:`, {
          erro: error,
          produto: product
        })
        return {
          ...product,
          status: 'normal' as const
        }
      }
    })

    set({ products: productsWithStatus })
    get().updateProductStatus()
  },
  updateProductStatus: () => {
    const { products, alertDays } = get()
    console.log('Atualizando status dos produtos. Total de produtos:', products.length)
    
    const notifications = products.reduce<{
      nearExpiration: ProductWithStatus[]
      expired: ProductWithStatus[]
    }>(
      (acc, product) => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        
        const expirationDate = new Date(product.dataDeValidadeDoProduto)
        expirationDate.setHours(0, 0, 0, 0)
        
        const daysUntilExpiration = differenceInDays(expirationDate, today)

        console.log(`Verificando notificações para: ${product.nomeDoProduto}`, {
          diasAteVencer: daysUntilExpiration,
          diasDeAlerta: alertDays,
          deveNotificar: daysUntilExpiration <= alertDays && daysUntilExpiration >= 0,
          status: product.status
        })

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