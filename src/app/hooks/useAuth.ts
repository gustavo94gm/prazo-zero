import { createClient } from '@/app/lib/supabase/client'
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Adicionar log para depuração de sessões
    console.log('[useAuth] Verificando usuário autenticado...')
    
    // Usando getUser para verificar autenticação de forma segura
    supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (error) {
        console.error('[useAuth] Erro ao verificar usuário:', error)
      } else {
        console.log('[useAuth] Status de autenticação:', user ? 'Autenticado' : 'Não autenticado')
      }
      
      setUser(user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log(`[useAuth] Evento de autenticação: ${event}`)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  return { user, loading }
}