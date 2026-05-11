'use client'

import { useState } from 'react'
import { usePendingReps } from '@/hooks'
import { useAppToast } from '../layout'
import { promoteToRep, updateVerificationStatus } from '@/lib/services'
import {
  Card, CardHeader, CardBody, Badge, Button, EmptyState,
  ErrorState, TableSkeleton, ConfirmModal, Avatar,
} from '@/components/ui'
import { Shield, CheckCircle, XCircle, MapPin, Calendar } from 'lucide-react'
import type { Profile } from '@/types'
import { formatDistanceToNow, format } from 'date-fns'

// ─── Rep Application Card ─────────────────────────────────────────────────────

function RepCard({
  profile,
  onApprove,
  onReject,
}: {
  profile: Profile
  onApprove: (p: Profile) => void
  onReject: (p: Profile) => void
}) {
  return (
    <Card hover className="flex flex-col">
      <CardBody className="flex-1">
        <div className="flex items-start gap-4">
          <Avatar name={profile.full_name ?? profile.email} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-slate-800 text-sm">
                  {profile.full_name ?? <span className="italic text-slate-400">Unknown</span>}
                </p>
                <p className="text-xs text-slate-400 truncate">{profile.email}</p>
              </div>
              <Badge label="pending" dot />
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin size={11} className="text-slate-400" />
                <span>{profile.campus ?? 'Campus not set'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar size={11} className="text-slate-400" />
                <span>Applied {formatDistanceToNow(new Date(profile.created_at), { addSuffix: true })}</span>
              </div>
            </div>
          </div>
        </div>
      </CardBody>

      <div className="px-5 py-3.5 border-t border-slate-100 flex gap-2">
        <Button
          variant="success"
          size="sm"
          className="flex-1 justify-center"
          onClick={() => onApprove(profile)}
        >
          <CheckCircle size={13} />
          Approve Rep
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onReject(profile)}
        >
          <XCircle size={13} />
        </Button>
      </div>
    </Card>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RepsPage() {
  const [confirm, setConfirm] = useState<{
    profile: Profile; action: 'approve' | 'reject'
  } | null>(null)
  const [acting, setActing] = useState(false)
  const toast = useAppToast()

  const { data: reps, loading, error, refetch } = usePendingReps()

  const execute = async () => {
    if (!confirm) return
    setActing(true)
    try {
      if (confirm.action === 'approve') {
        await promoteToRep(confirm.profile.id)
        toast(`🎓 ${confirm.profile.full_name ?? confirm.profile.email} is now a Campus Rep`, 'success')
      } else {
        await updateVerificationStatus(confirm.profile.id, 'rejected')
        toast(`❌ Rep application rejected`, 'error')
      }
      refetch()
    } catch (e: any) {
      toast(`Error: ${e.message}`, 'error')
    } finally {
      setActing(false)
      setConfirm(null)
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">

      {/* Header info */}
      <Card>
        <CardBody className="flex items-center gap-4">
          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
            <Shield size={20} className="text-violet-600" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-slate-800">Campus Representative Verification</p>
            <p className="text-sm text-slate-400 mt-0.5">
              Campus Reps can moderate listings on their campus and verify fellow students.
              Approve only legitimate student union or accommodation reps.
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold font-mono text-violet-600">{reps?.length ?? 0}</p>
            <p className="text-xs text-slate-400">Awaiting review</p>
          </div>
        </CardBody>
      </Card>

      {/* Rep cards grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardBody>
                <div className="animate-pulse space-y-3">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-slate-100 rounded w-32" />
                      <div className="h-2.5 bg-slate-100 rounded w-24" />
                    </div>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded w-20" />
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !reps?.length ? (
        <Card>
          <EmptyState
            icon="🎓"
            title="No pending rep applications"
            subtitle="All campus representative applications have been processed."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reps.map(rep => (
            <RepCard
              key={rep.id}
              profile={rep}
              onApprove={p => setConfirm({ profile: p, action: 'approve' })}
              onReject={p => setConfirm({ profile: p, action: 'reject' })}
            />
          ))}
        </div>
      )}

      {/* Audit note */}
      <Card>
        <CardBody className="flex items-start gap-3">
          <span className="text-lg">📋</span>
          <div>
            <p className="text-sm font-semibold text-slate-700">Audit Trail</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              All approvals and rejections are recorded in the <code className="bg-slate-100 px-1 rounded text-xs">campus_reps</code> table
              with your admin ID (<code className="bg-slate-100 px-1 rounded text-xs">verified_by</code>)
              and timestamp (<code className="bg-slate-100 px-1 rounded text-xs">verified_at</code>)
              for full accountability.
            </p>
          </div>
        </CardBody>
      </Card>

      {confirm && (
        <ConfirmModal
          title={confirm.action === 'approve' ? 'Approve Campus Rep' : 'Reject Application'}
          message={
            confirm.action === 'approve'
              ? `${confirm.profile.full_name ?? confirm.profile.email} will be promoted to Campus Rep for ${confirm.profile.campus ?? 'their campus'}. They will gain moderation privileges.`
              : `This application from ${confirm.profile.full_name ?? confirm.profile.email} will be permanently rejected.`
          }
          confirmLabel={confirm.action === 'approve' ? 'Yes, Approve' : 'Yes, Reject'}
          danger={confirm.action === 'reject'}
          onConfirm={execute}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  )
}
