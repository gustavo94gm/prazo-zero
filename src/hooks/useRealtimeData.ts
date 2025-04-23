'use client'

import { useState, useEffect, useRef } from 'react'
import { useSupabase } from '@/providers/SupabaseProvider'
import { useQuery } from '@tanstack/react-query'
import { getProdutos } from '@/services/produtos'
import { logAction } from '@/app/actions/logAction'
import type { Product } from '@/types/product'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export function useRealtimeData() {
  const supabase = useSupabase()
  const [data, setData] = useState<Product[]>([])

  // flags para limitar chamadas de logAction
  const hasLoggedFetch = useRef(false)
  const hasLoggedRealtime = useRef(false)
  const hasLoggedUnsubscribe = useRef(false)

  const { data: initialData, isLoading } = useQuery({
    queryKey: ['produtos'],
    queryFn: () => getProdutos(),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  useEffect(() => {
    if (initialData && !hasLoggedFetch.current) {
      setData(initialData)
      logAction('fetch', { count: initialData.length })
      hasLoggedFetch.current = true
    }
  }, [initialData])

  useEffect(() => {
    const channel = supabase
      .channel('public:produtos')
      .on<RealtimePostgresChangesPayload<Product>>(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'produtos' },
        (payload) => {
          const recordNew = payload.new as Product
          const recordOld = payload.old as Product | undefined
          setData((current) => {
            let updated = [...current]
            if (payload.eventType === 'INSERT') updated.push(recordNew)
            if (payload.eventType === 'UPDATE') {
              updated = updated.map((item) =>
                item.id === recordNew.id ? recordNew : item
              )
            }
            if (payload.eventType === 'DELETE' && recordOld) {
              updated = updated.filter((item) => item.id !== recordOld.id)
            }
            return updated
          })
          if (!hasLoggedRealtime.current) {
            logAction('realtime_update', { event: payload.eventType, record: recordNew, oldRecord: recordOld })
            hasLoggedRealtime.current = true
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      if (!hasLoggedUnsubscribe.current) {
        logAction('unsubscribe', {})
        hasLoggedUnsubscribe.current = true
      }
    }
  }, [supabase])

  return { data, isLoading }
}
