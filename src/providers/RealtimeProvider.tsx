'use client'

import { useEffect } from 'react'
import { useProductStore, realtimeChannel } from '@/store/useProductStore'
import { createClient } from '@/app/lib/supabase/client'

export default function RealtimeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const initRealtime = async () => {
      try {
        console.log('Inicializando conexão Realtime global')
        
        useProductStore.getState().initializeRealtimeSubscription()
      } catch (error) {
        console.error('Erro ao inicializar Realtime:', error)
      }
    }

    initRealtime()

    return () => {
      if (realtimeChannel) {
        console.log('Desconectando canal Realtime')
        const supabase = createClient()
        supabase.removeChannel(realtimeChannel)
      }
    }
  }, [])

  return children
} 