'use client'

import { useState, useEffect, useCallback } from 'react'
import * as services from '@/lib/services'
import type {
  Profile,
  PendingListing,
  DataDropStats,
} from '@/types'

// ─── Generic fetch hook ───────────────────────────────────────────────────────

function useFetch<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      setData(result)
    } catch (e: any) {
      setError(e.message ?? 'Unknown error')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => { load() }, [load])

  return { data, loading, error, refetch: load }
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export function useDashboardStats() {
  return useFetch<DataDropStats>(services.fetchDashboardStats)
}

// ─── Pending Listings (moderation queue) ─────────────────────────────────────

export function usePendingListings() {
  return useFetch<PendingListing[]>(services.fetchPendingListings)
}

// ─── All Listings ─────────────────────────────────────────────────────────────

export function useAllListings() {
  return useFetch<PendingListing[]>(services.fetchAllListings)
}

// ─── Users / Profiles ─────────────────────────────────────────────────────────

export function useProfiles(search: string) {
  return useFetch<Profile[]>(
    () => services.fetchAllProfiles(search),
    [search]
  )
}

// ─── Pending Campus Reps ──────────────────────────────────────────────────────

export function usePendingReps() {
  return useFetch<Profile[]>(services.fetchPendingReps)
}

// ─── User Growth Data ─────────────────────────────────────────────────────────

export function useUserGrowth() {
  return useFetch<{ day: string; count: number }[]>(services.fetchUserGrowth)
}

// ─── Toast ────────────────────────────────────────────────────────────────────

import type { Toast } from '@/types'

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3500)
  }, [])

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return { toasts, show, dismiss }
}
