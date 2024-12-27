'use server'

import { createClient } from '@/app/lib/supabase/server'

interface Product {
  id: string
  name: string
  expiration_date: string
  alert_date: string
  quantity: number
  status: 'normal' | 'near_expiration' | 'expired'
}

export async function getExpirationNotifications() {
  const supabase = await createClient()
  const today = new Date()

  // Busca todos os produtos que:
  // 1. Já passaram da data de alerta mas não venceram (próximos do vencimento)
  // 2. Já venceram (vencidos)
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .or(`and(alert_date.lte.${today.toISOString()},expiration_date.gt.${today.toISOString()}),expiration_date.lt.${today.toISOString()}`)
    .order('expiration_date', { ascending: true })

  if (error) {
    console.error('Erro ao buscar produtos:', error)
    return {
      nearExpiration: [],
      expired: []
    }
  }

  // Separa os produtos em duas categorias
  const categorizedProducts = (products || []).reduce<{
    nearExpiration: Product[]
    expired: Product[]
  }>(
    (acc, product) => {
      const expirationDate = new Date(product.expiration_date)
      
      if (expirationDate < today) {
        // Produto vencido
        acc.expired.push({
          ...product,
          status: 'expired'
        })
      } else if (new Date(product.alert_date) <= today) {
        // Produto próximo do vencimento (passou da data de alerta)
        acc.nearExpiration.push({
          ...product,
          status: 'near_expiration'
        })
      }
      
      return acc
    },
    { nearExpiration: [], expired: [] }
  )

  return categorizedProducts
} 