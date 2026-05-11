// ─── Database Types (mirror your exact Supabase schema) ─────────────────────

export type VerificationStatus = 'pending' | 'verified' | 'rejected'
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold'
export type ListingType = 'marketplace' | 'service' | 'housing'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  campus: string | null
  is_campus_rep: boolean
  verification_status: VerificationStatus
  created_at: string
}

export interface Listing {
  id: string
  user_id: string
  type: ListingType
  title: string
  description: string | null
  price: number | null
  campus: string
  status: ListingStatus
  created_at: string
}

export interface CampusRep {
  id: string
  user_id: string
  campus: string
  verified_at: string | null
  verified_by: string | null
  created_at: string
}

// ─── RPC Return Types (match your SQL function signatures exactly) ────────────

export interface PendingListing {
  id: string
  title: string
  description: string | null
  price: number | null
  campus: string
  type: ListingType
  status: ListingStatus
  user_id: string
  created_at: string
  user_email: string
}

export interface DataDropStats {
  total_listings: number
  pending_listings: number
  approved_today: number
  active_campus_reps: number
}

// ─── UI State Types ───────────────────────────────────────────────────────────

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

export interface NavItem {
  label: string
  href: string
  icon: string
  badge?: number
}
