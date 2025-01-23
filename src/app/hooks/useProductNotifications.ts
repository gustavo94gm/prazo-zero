'use client'

import { useEffect, useState } from 'react'
import { differenceInDays } from 'date-fns'

interface Product {
  id: number
  nomeDoProduto: string
  dataDeValidadeDoProduto: string
  quantidadeEmEstoque: number
  dias_alerta?: number
}

interface ProductNotification {
  id: number
  nomeDoProduto: string
  dataDeValidadeDoProduto: string
  quantidadeEmEstoque: number
  status: 'near_expiration' | 'expired'
  daysUntilExpiration?: number
}

interface UseProductNotifications {
  nearExpiration: ProductNotification[]
  expired: ProductNotification[]
  hasNotifications: boolean
  totalNotifications: number
}

export function useProductNotifications(products: Product[]): UseProductNotifications {
  const [notifications, setNotifications] = useState<{
    nearExpiration: ProductNotification[]
    expired: ProductNotification[]
  }>({
    nearExpiration: [],
    expired: []
  })

  useEffect(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Normaliza a data para comparação

    const categorizedProducts = products.reduce<{
      nearExpiration: ProductNotification[]
      expired: ProductNotification[]
    }>(
      (acc, product) => {
        // Certifica que a data está no formato correto e normaliza
        const expirationDate = new Date(product.dataDeValidadeDoProduto)
        expirationDate.setHours(0, 0, 0, 0)
        
        // Calcula a diferença em dias
        const daysUntilExpiration = differenceInDays(expirationDate, today)
        
        const notification = {
          id: product.id,
          nomeDoProduto: product.nomeDoProduto,
          dataDeValidadeDoProduto: product.dataDeValidadeDoProduto,
          quantidadeEmEstoque: product.quantidadeEmEstoque,
          status: 'near_expiration' as const,
          daysUntilExpiration
        }

        if (daysUntilExpiration < 0) {
          // Produto vencido
          acc.expired.push({
            ...notification,
            status: 'expired'
          })
        } else if (daysUntilExpiration <= (product.dias_alerta || 14)) {
          // Produto próximo do vencimento (dentro do período de alerta configurado)
          // Se dias_alerta não estiver definido, usa 14 dias como padrão
          acc.nearExpiration.push(notification)
        }
        
        return acc
      },
      { nearExpiration: [], expired: [] }
    )

    // Ordena os produtos por proximidade do vencimento
    categorizedProducts.nearExpiration.sort((a, b) => 
      (a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0)
    )
    
    categorizedProducts.expired.sort((a, b) => 
      (b.daysUntilExpiration || 0) - (a.daysUntilExpiration || 0)
    )

    setNotifications(categorizedProducts)
  }, [products])

  return {
    ...notifications,
    hasNotifications: notifications.nearExpiration.length > 0 || notifications.expired.length > 0,
    totalNotifications: notifications.nearExpiration.length + notifications.expired.length
  }
} 