import { createClient } from '@/app/lib/supabase/client'
import { Product } from '@/types/product'
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

let cachedProducts: Product[] = []
const supabaseClient = createClient()

export async function getProdutos() {
  try {
    if (cachedProducts.length === 0) {
      const { data, error } = await supabaseClient
        .from('miniMercadoEAcougueOliveira')
        .select('*')

      if (error) throw error
      cachedProducts = data || []

      supabaseClient
        .channel('produtos-changes')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'miniMercadoEAcougueOliveira' },
          (payload: RealtimePostgresChangesPayload<Product>) => {
            switch (payload.eventType) {
              case 'INSERT':
                cachedProducts = [...cachedProducts, payload.new]
                break
              case 'UPDATE':
                cachedProducts = cachedProducts.map(p => 
                  p.id === payload.new.id ? payload.new : p
                )
                break
              case 'DELETE':
                cachedProducts = cachedProducts.filter(p => 
                  p.id !== payload.old.id
                )
                break
            }
          }
        )
        .subscribe()
    }

    return cachedProducts
  } catch (error) {
    console.error('Erro no serviço de produtos:', error)
    throw error
  }
}