'use client'

import { useState } from 'react'
import { useProfiles } from '@/hooks'
import { useAppToast } from '../layout'
import { updateVerificationStatus } from '@/lib/services'
import {
  Card, CardHeader, Badge, Button, EmptyState, ErrorState,
  TableSkeleton, ConfirmModal, SearchInput, Avatar,
} from '@/components/ui'
import { CheckCircle, Ban, RefreshCw, Shield } from 'lucide-react'
import type { Profile, VerificationStatus } from '@/types'
import { formatDistanceToNow } from 'date-fns'
import { clsx } from 'clsx'

// ─── User Row ─────────────────────────────────────────────────────────────────

function UserRow({
  profile,
  onVerify,
  onReject,
}: {
  profile: Profile
  onVerify: (p: Profile) => void
  onReject: (p: Profile) => void
}) {
  return (
    <tr className="group hover:bg-slate-50 transition-colors">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Avatar name={profile.full_name ?? profile.email} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">
              {profile.full_name ?? <span className="italic text-slate-400">No name</span>}
            </p>
            <p className="text-xs text-slate-400 truncate">{profile.email}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <span className="text-sm text-slate-600">{profile.campus ?? '—'}</span>
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Badge
            label={profile.verification_status}
            variant={profile.verification_status}
            dot={profile.verification_status === 'pending'}
          />
          {profile.is_campus_rep && (
            <Badge label="Rep" variant="rep" />
          )}
        </div>
      </td>
      <td className="px-5 py-3.5 text-xs text-slate-400">
        {formatDistanceToNow(new Date(profile.created_at), { addSuffix: true })}
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {profile.verification_status !== 'verified' && (
            <Button size="sm" variant="success" onClick={() => onVerify(profile)}>
              <CheckCircle size={12} />
              Verify
            </Button>
          )}
          {profile.verification_status !== 'rejected' && (
            <Button size="sm" variant="danger" onClick={() => onReject(profile)}>
              <Ban size={12} />
              Suspend
            </Button>
          )}
          {profile.verification_status === 'rejected' && (
            <Button size="sm" variant="ghost" onClick={() => onVerify(profile)}>
              <RefreshCw size={12} />
              Reinstate
            </Button>
          )}
        </div>
      </td>
    </tr>
  )
}

// ─── Filter Chips ─────────────────────────────────────────────────────────────

type Filter = 'all' | 'pending' | 'verified' | 'rejected'

function FilterChip({ label, active, count, onClick }: {
  label: string; active: boolean; count: number; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 flex items-center gap-1.5',
        active
          ? 'bg-plug-500 text-white'
          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
      )}
    >
      {label}
      <span className={clsx(
        'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
        active ? 'bg-white/20 text-white' : 'bg-slate-300 text-slate-600'
      )}>
        {count}
      </span>
    </button>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [confirm, setConfirm] = useState<{
    profile: Profile; action: 'verify' | 'suspend'
  } | null>(null)
  const [acting, setActing] = useState(false)

  const toast = useAppToast()
  const { data: profiles, loading, error, refetch } = useProfiles(search)

  const filtered = (profiles ?? []).filter(p => {
    if (filter === 'all') return true
    return p.verification_status === filter
  })

  const counts = {
    all:      (profiles ?? []).length,
    pending:  (profiles ?? []).filter(p => p.verification_status === 'pending').length,
    verified: (profiles ?? []).filter(p => p.verification_status === 'verified').length,
    rejected: (profiles ?? []).filter(p => p.verification_status === 'rejected').length,
  }

  const executeAction = async () => {
    if (!confirm) return
    setActing(true)
    const newStatus: VerificationStatus = confirm.action === 'verify' ? 'verified' : 'rejected'
    try {
      await updateVerificationStatus(confirm.profile.id, newStatus)
      toast(
        confirm.action === 'verify'
          ? `✅ ${confirm.profile.full_name ?? confirm.profile.email} has been verified`
          : `🚫 ${confirm.profile.full_name ?? confirm.profile.email} has been suspended`,
        confirm.action === 'verify' ? 'success' : 'error'
      )
      refetch()
    } catch (e: any) {
      toast(`Error: ${e.message}`, 'error')
    } finally {
      setActing(false)
      setConfirm(null)
    }
  }

  return (
    <div className="space-y-5 animate-slide-up">

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Users', value: counts.all, icon: '👥', color: 'text-plug-600 bg-plug-50' },
          { label: 'Pending Verification', value: counts.pending, icon: '⏳', color: 'text-amber-600 bg-amber-50' },
          { label: 'Verified Students', value: counts.verified, icon: '✅', color: 'text-emerald-600 bg-emerald-50' },
        ].map(({ label, value, icon, color }) => (
          <Card key={label}>
            <div className="px-5 py-4 flex items-center gap-3">
              <div className={clsx('px-3 py-1.5 rounded-lg font-bold font-mono text-xl', color)}>
                {value}
              </div>
              <div>
                <p className="text-xs text-slate-400">{icon}</p>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            {(Object.entries(counts) as [Filter, number][]).map(([f, n]) => (
              <FilterChip
                key={f}
                label={f.charAt(0).toUpperCase() + f.slice(1)}
                active={filter === f}
                count={n}
                onClick={() => setFilter(f)}
              />
            ))}
          </div>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name or email…"
          />
        </CardHeader>

        {loading ? (
          <TableSkeleton rows={7} />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : !filtered.length ? (
          <EmptyState
            icon="👤"
            title="No users found"
            subtitle="Try adjusting your search or filter"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['User', 'Campus', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(profile => (
                  <UserRow
                    key={profile.id}
                    profile={profile}
                    onVerify={p => setConfirm({ profile: p, action: 'verify' })}
                    onReject={p => setConfirm({ profile: p, action: 'suspend' })}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-400">
            Showing {filtered.length} of {counts.all} users
          </div>
        )}
      </Card>

      {confirm && (
        <ConfirmModal
          title={confirm.action === 'verify' ? 'Verify Student Account' : 'Suspend Account'}
          message={
            confirm.action === 'verify'
              ? `This will mark ${confirm.profile.full_name ?? confirm.profile.email} as a verified student. They will gain full marketplace access.`
              : `Suspending ${confirm.profile.full_name ?? confirm.profile.email} will block their ability to post listings or transact on Campus Plug.`
          }
          confirmLabel={confirm.action === 'verify' ? 'Verify Account' : 'Suspend Account'}
          danger={confirm.action === 'suspend'}
          onConfirm={executeAction}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  )
}
