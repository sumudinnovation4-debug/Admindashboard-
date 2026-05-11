'use client'

import { useState } from 'react'
import { usePendingListings, useAllListings } from '@/hooks'
import { useAppToast } from '../layout'
import { moderateListing } from '@/lib/services'
import {
  Card, CardHeader, Badge, Button, EmptyState, ErrorState,
  TableSkeleton, ConfirmModal, SearchInput, Avatar,
} from '@/components/ui'
import { CheckCircle, XCircle, Eye } from 'lucide-react'
import type { PendingListing, ListingStatus } from '@/types'
import { formatDistanceToNow } from 'date-fns'
import { clsx } from 'clsx'

// ─── Single listing row ───────────────────────────────────────────────────────

function ListingRow({
  listing,
  onAction,
}: {
  listing: PendingListing
  onAction: (id: string, status: ListingStatus, title: string) => void
}) {
  const isPending = listing.status === 'pending'

  return (
    <tr className="group hover:bg-slate-50 transition-colors">
      <td className="px-5 py-3.5">
        <div className="flex items-start gap-3">
          <Avatar name={listing.user_email} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate max-w-[200px]">
              {listing.title}
            </p>
            <p className="text-xs text-slate-400 truncate">{listing.user_email}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <Badge label={listing.type} variant={listing.type} />
      </td>
      <td className="px-5 py-3.5">
        <span className="text-sm text-slate-600 font-medium">{listing.campus}</span>
      </td>
      <td className="px-5 py-3.5">
        {listing.price != null ? (
          <span className="text-sm font-semibold text-slate-800 font-mono">
            ₦{listing.price.toLocaleString()}
          </span>
        ) : (
          <span className="text-xs text-slate-300">—</span>
        )}
      </td>
      <td className="px-5 py-3.5">
        <Badge label={listing.status} variant={listing.status} dot={listing.status === 'pending'} />
      </td>
      <td className="px-5 py-3.5 text-xs text-slate-400">
        {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {isPending && (
            <>
              <Button
                size="sm"
                variant="success"
                onClick={() => onAction(listing.id, 'approved', listing.title)}
              >
                <CheckCircle size={12} />
                Approve
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => onAction(listing.id, 'rejected', listing.title)}
              >
                <XCircle size={12} />
                Reject
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}

// ─── Tab types ────────────────────────────────────────────────────────────────

type TabId = 'queue' | 'all'

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ModerationPage() {
  const [activeTab, setActiveTab] = useState<TabId>('queue')
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState<{
    id: string; status: ListingStatus; title: string
  } | null>(null)
  const [acting, setActing] = useState(false)

  const toast = useAppToast()
  const pending = usePendingListings()
  const all = useAllListings()

  const source = activeTab === 'queue' ? pending : all
  const rows = (source.data ?? []).filter(l =>
    !search ||
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.user_email.toLowerCase().includes(search.toLowerCase()) ||
    l.campus.toLowerCase().includes(search.toLowerCase())
  )

  const handleAction = (id: string, status: ListingStatus, title: string) => {
    setConfirm({ id, status, title })
  }

  const executeAction = async () => {
    if (!confirm) return
    setActing(true)
    try {
      await moderateListing(confirm.id, confirm.status)
      toast(
        confirm.status === 'approved'
          ? `✅ "${confirm.title}" approved and is now live`
          : `🚫 "${confirm.title}" has been rejected`,
        confirm.status === 'approved' ? 'success' : 'error'
      )
      // Refetch both
      pending.refetch()
      all.refetch()
    } catch (e: any) {
      toast(`Error: ${e.message}`, 'error')
    } finally {
      setActing(false)
      setConfirm(null)
    }
  }

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'queue', label: 'Approval Queue', count: pending.data?.length },
    { id: 'all', label: 'All Listings', count: all.data?.length },
  ]

  return (
    <div className="space-y-5 animate-slide-up">

      {/* Quick stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Awaiting Review', value: pending.data?.length ?? '—', color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Approved Today', value: (all.data ?? []).filter(l => l.status === 'approved' && new Date(l.created_at) > new Date(Date.now() - 86400000)).length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Listings', value: all.data?.length ?? '—', color: 'text-plug-600', bg: 'bg-plug-50' },
        ].map(({ label, value, color, bg }) => (
          <Card key={label}>
            <div className="px-5 py-4 flex items-center gap-3">
              <div className={clsx('px-3 py-1.5 rounded-lg font-bold font-mono text-xl', bg, color)}>
                {value}
              </div>
              <p className="text-xs text-slate-500 font-medium leading-tight">{label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Main table */}
      <Card>
        <CardHeader>
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'px-3.5 py-1.5 rounded-md text-sm font-semibold transition-all duration-150',
                  activeTab === tab.id
                    ? 'bg-white text-slate-800 shadow-card'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                {tab.label}
                {tab.count != null && (
                  <span className={clsx(
                    'ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                    tab.id === 'queue' && tab.count > 0
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                  )}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search listings…"
          />
        </CardHeader>

        {source.loading ? (
          <TableSkeleton rows={6} />
        ) : source.error ? (
          <ErrorState message={source.error} onRetry={source.refetch} />
        ) : !rows.length ? (
          <EmptyState
            icon={activeTab === 'queue' ? '✅' : '📦'}
            title={activeTab === 'queue' ? 'Queue is clear!' : 'No listings found'}
            subtitle={activeTab === 'queue' ? 'All submissions have been reviewed.' : 'Try a different search term.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Listing / Seller', 'Type', 'Campus', 'Price', 'Status', 'Posted', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map(listing => (
                  <ListingRow
                    key={listing.id}
                    listing={listing}
                    onAction={handleAction}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Confirm modal */}
      {confirm && (
        <ConfirmModal
          title={confirm.status === 'approved' ? 'Approve Listing' : 'Reject Listing'}
          message={
            confirm.status === 'approved'
              ? `"${confirm.title}" will be visible to all users on Campus Plug.`
              : `"${confirm.title}" will be removed from the platform. The seller will not be notified automatically.`
          }
          confirmLabel={confirm.status === 'approved' ? 'Yes, Approve' : 'Yes, Reject'}
          danger={confirm.status === 'rejected'}
          onConfirm={executeAction}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  )
}
