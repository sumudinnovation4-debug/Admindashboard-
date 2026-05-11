/**
 * campusplug-admin/src/lib/services.ts
 *
 * Service layer — every Supabase call goes here.
 * Components import from this file, never call Supabase directly.
 * Swap mock → real by setting NEXT_PUBLIC_SUPABASE_URL in .env.local.
 */

import { getSupabase } from './supabase'
import type {
  Profile,
  PendingListing,
  DataDropStats,
  ListingStatus,
  VerificationStatus,
} from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// STATS  (calls get_data_drop_stats RPC)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchDashboardStats(): Promise<DataDropStats> {
  const supabase = getSupabase()

  const { data, error } = await supabase.rpc('get_data_drop_stats')
  if (error) throw new Error(`fetchDashboardStats: ${error.message}`)

  // RPC returns an array of one row
  const row = Array.isArray(data) ? data[0] : data
  return {
    total_listings:      Number(row?.total_listings ?? 0),
    pending_listings:    Number(row?.pending_listings ?? 0),
    approved_today:      Number(row?.approved_today ?? 0),
    active_campus_reps:  Number(row?.active_campus_reps ?? 0),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MODERATION  (calls get_pending_listings RPC + moderate_listing RPC)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchPendingListings(): Promise<PendingListing[]> {
  const supabase = getSupabase()

  const { data, error } = await supabase.rpc('get_pending_listings')
  if (error) throw new Error(`fetchPendingListings: ${error.message}`)

  return (data as PendingListing[]) ?? []
}

export async function fetchAllListings(): Promise<PendingListing[]> {
  const supabase = getSupabase()

  // Direct table query joining profiles for email
  const { data, error } = await supabase
    .from('listings')
    .select(`
      id, title, description, price, campus, type, status, user_id, created_at,
      profiles!inner ( email )
    `)
    .order('created_at', { ascending: false })

  if (error) throw new Error(`fetchAllListings: ${error.message}`)

  return (data ?? []).map((row: any) => ({
    ...row,
    user_email: row.profiles?.email ?? 'unknown',
  }))
}

export async function moderateListing(
  listingId: string,
  newStatus: ListingStatus
): Promise<void> {
  const supabase = getSupabase()

  const { error } = await supabase.rpc('moderate_listing', {
    listing_id: listingId,
    new_status: newStatus,
  })
  if (error) throw new Error(`moderateListing: ${error.message}`)
}

// ─────────────────────────────────────────────────────────────────────────────
// USERS / PROFILES
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchAllProfiles(search?: string): Promise<Profile[]> {
  const supabase = getSupabase()

  let query = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (search && search.trim()) {
    // Supabase text filter: match email OR full_name
    query = query.or(
      `email.ilike.%${search}%,full_name.ilike.%${search}%`
    )
  }

  const { data, error } = await query
  if (error) throw new Error(`fetchAllProfiles: ${error.message}`)

  return (data as Profile[]) ?? []
}

export async function updateVerificationStatus(
  userId: string,
  status: VerificationStatus
): Promise<void> {
  const supabase = getSupabase()

  const { error } = await supabase
    .from('profiles')
    .update({ verification_status: status })
    .eq('id', userId)

  if (error) throw new Error(`updateVerificationStatus: ${error.message}`)
}

export async function fetchPendingReps(): Promise<Profile[]> {
  const supabase = getSupabase()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('verification_status', 'pending')
    .eq('is_campus_rep', true)
    .order('created_at', { ascending: false })

  if (error) throw new Error(`fetchPendingReps: ${error.message}`)

  return (data as Profile[]) ?? []
}

export async function promoteToRep(userId: string): Promise<void> {
  const supabase = getSupabase()

  const { error } = await supabase
    .from('profiles')
    .update({
      is_campus_rep: true,
      verification_status: 'verified',
    })
    .eq('id', userId)

  if (error) throw new Error(`promoteToRep: ${error.message}`)
}

// ─────────────────────────────────────────────────────────────────────────────
// USER GROWTH  (for the chart — query profiles grouped by day)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchUserGrowth(): Promise<{ day: string; count: number }[]> {
  const supabase = getSupabase()

  // Pull signups from the last 30 days, group by date in JS
  const since = new Date()
  since.setDate(since.getDate() - 30)

  const { data, error } = await supabase
    .from('profiles')
    .select('created_at')
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: true })

  if (error) throw new Error(`fetchUserGrowth: ${error.message}`)

  // Group by day label
  const buckets: Record<string, number> = {}
  ;(data ?? []).forEach((row: any) => {
    const day = new Date(row.created_at).toLocaleDateString('en-NG', {
      month: 'short', day: 'numeric',
    })
    buckets[day] = (buckets[day] ?? 0) + 1
  })

  return Object.entries(buckets).map(([day, count]) => ({ day, count }))
}
