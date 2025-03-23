import { createClient } from '@/app/lib/supabase/client'
import { Product } from '@/types/product'
import { useProductStore } from '@/store/useProductStore'

let cachedProducts: Product[] = []
let fetchPromise: Promise<Product[]> | null = null
let lastFetchTime = 0
const CACHE_TTL = 30000

export async function getProdutos(): Promise<Product[]> {
  const storeProducts = useProductStore.getState().products
  if (storeProducts.length > 0) {
    return storeProducts
  }

  const now = Date.now()
  if (cachedProducts.length > 0 && now - lastFetchTime < CACHE_TTL) {
    console.log('Usando produtos em cache')
    return cachedProducts
  }

  if (fetchPromise) {
    console.log('Reutilizando promessa de busca existente')
    return fetchPromise
  }

  console.log('Buscando produtos da API')
  fetchPromise = fetchProdutosFromAPI()
  
  try {
    const products = await fetchPromise
    lastFetchTime = Date.now()
    return products
  } finally {
    fetchPromise = null
  }
}

async function fetchProdutosFromAPI(): Promise<Product[]> {
  try {
    const supabaseClient = createClient()
    const { data, error } = await supabaseClient
      .from('produtos')
      .select('*')

    if (error) throw error
    
    cachedProducts = data || []

    if (cachedProducts.length > 0) {
      console.log(`Atualizando store com ${cachedProducts.length} produtos da API`)
      useProductStore.getState().setProducts(cachedProducts)
    }


    return cachedProducts
  } catch (error) {
    console.error('Erro no serviço de produtos:', error)
    return []
  }
}

export function invalidateProductsCache() {
  console.log('Cache de produtos invalidado')
  cachedProducts = []
  lastFetchTime = 0
}