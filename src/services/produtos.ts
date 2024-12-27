const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    // Browser should use relative path
    return ''
  }
  
  // Server should use absolute path
  return process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
}

export async function getProdutos() {
  try {
    const baseUrl = getBaseUrl()
    const response = await fetch(`${baseUrl}/api/supabase/getProdutos`)
    if (!response.ok) {
      throw new Error('Erro ao buscar produtos')
    }
    const data = await response.json()
    
    return data
  } catch (error) {
    console.error('Erro no serviço de produtos:', error)
    throw error
  }
} 