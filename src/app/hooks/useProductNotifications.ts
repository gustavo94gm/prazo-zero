'use client'

import { useEffect, useState } from 'react'

interface Product {
  id: string
  nome: string // campo da tabela do Supabase
  data_vencimento: string // campo da tabela do Supabase
  dias_alerta: number // campo da tabela do Supabase
  quantidade: number // campo da tabela do Supabase
}

interface ProductNotification {
  id: string
  name: string
  expiration_date: string
  quantity: number
  status: 'near_expiration' | 'expired'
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

    const categorizedProducts = products.reduce<{
      nearExpiration: ProductNotification[]
      expired: ProductNotification[]
    }>(
      (acc, product) => {
        // Certifica que a data está no formato correto
        const expirationDate = new Date(product.data_vencimento)
        
        // Calcula a data de alerta baseada nos dias configurados para o produto
        const alertDate = new Date(expirationDate)
        alertDate.setDate(alertDate.getDate() - (product.dias_alerta || 0))
        
        const notification = {
          id: product.id,
          name: product.nome,
          expiration_date: product.data_vencimento,
          quantity: product.quantidade,
          status: 'near_expiration' as const
        }

        if (expirationDate < today) {
          // Produto vencido
          acc.expired.push({
            ...notification,
            status: 'expired'
          })
        } else if (alertDate <= today && today <= expirationDate) {
          // Produto próximo do vencimento (dentro do período de alerta configurado)
          acc.nearExpiration.push(notification)
        }
        
        return acc
      },
      { nearExpiration: [], expired: [] }
    )

    setNotifications(categorizedProducts)
  }, [products])

  return {
    ...notifications,
    hasNotifications: notifications.nearExpiration.length > 0 || notifications.expired.length > 0,
    totalNotifications: notifications.nearExpiration.length + notifications.expired.length
  }
} 