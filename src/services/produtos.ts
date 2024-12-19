export async function getProdutos() {
  const response = await fetch('/api/supabase/getProdutos')
  if (!response.ok) {
    throw new Error('Falha ao carregar produtos')
  }
  return response.json()
} 