import { create } from 'zustand'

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
}

interface ProductStore {
  products: ProductWithStatus[]
  notifications: {
    nearExpiration: ProductWithStatus[]
    expired: ProductWithStatus[]
  }
  setProducts: (products: Product[]) => void
  updateProductStatus: () => void
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  notifications: {
    nearExpiration: [],
    expired: []
  },
  setProducts: (products) => {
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
        const expirationDate = new Date(product.dataDeValidadeDoProduto)

        if (isNaN(expirationDate.getTime())) {
          console.warn(`Data de vencimento inválida para o produto ${product.nomeDoProduto}:`, product.dataDeValidadeDoProduto)
          return {
            ...product,
            status: 'normal' as const
          }
        }

        const diasAlerta = 30
        const alertDate = new Date(expirationDate)
        alertDate.setDate(expirationDate.getDate() - diasAlerta)

        let status: 'normal' | 'near_expiration' | 'expired' = 'normal'

        const todayTime = today.getTime()
        const expirationTime = expirationDate.getTime()
        const alertTime = alertDate.getTime()

        if (todayTime >= expirationTime) {
          status = 'expired'
        } else if (todayTime >= alertTime) {
          status = 'near_expiration'
        }

        return {
          ...product,
          status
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
    const { products } = get()
    
    const notifications = products.reduce<{
      nearExpiration: ProductWithStatus[]
      expired: ProductWithStatus[]
    }>(
      (acc, product) => {
        if (product.status === 'expired') {
          acc.expired.push(product)
        } else if (product.status === 'near_expiration') {
          acc.nearExpiration.push(product)
        }
        return acc
      },
      { nearExpiration: [], expired: [] }
    )

    set({ notifications })
  }
})) 