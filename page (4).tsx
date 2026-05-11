'use client'

import { useDashboardStats, useUserGrowth, usePendingListings } from '@/hooks'
import { Card, CardHeader, CardBody, Skeleton, ErrorState, Badge } from '@/components/ui'
import { Users, ShoppingBag, Shield, TrendingUp } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  title, value, icon: Icon, color, sub, loading
}: {
  title: string
  value: string | number
  icon: React.ElementType
  color: string
  sub?: string
  loading?: boolean
}) {
  const colors: Record<string, string> = {
    blue:   'bg-plug-50 text-plug-600',
    emerald:'bg-emerald-50 text-emerald-600',
    amber:  'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600',
  }
  const bar: Record<string, string> = {
    blue:   'bg-plug-500',
    emerald:'bg-emerald-500',
    amber:  'bg-amber-500',
    violet: 'bg-violet-500',
  }

  return (
    <Card hover className="relative overflow-hidden">
      {/* Accent bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${bar[color]}`} />

      <CardBody className="pl-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-24 mt-2" />
            ) : (
              <p className="text-3xl font-bold text-slate-800 mt-1.5 font-mono">{value}</p>
            )}
            {sub && !loading && (
              <p className="text-xs text-slate-400 mt-1">{sub}</p>
            )}
          </div>
          <div className={`p-2.5 rounded-xl ${colors[color]}`}>
            <Icon size={20} />
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Mini SVG Line Chart ──────────────────────────────────────────────────────

function GrowthChart({ data }: { data: { day: string; count: number }[] }) {
  if (!data.length) return (
    <div className="h-32 flex items-center justify-center text-slate-300 text-sm">
      No growth data yet
    </div>
  )

  const W = 600, H = 120
  const pad = { t: 8, r: 12, b: 28, l: 36 }
  const counts = data.map(d => d.count)
  const min = Math.min(...counts), max = Math.max(...counts)
  const range = max - min || 1

  const xScale = (i: number) => pad.l + (i / Math.max(data.length - 1, 1)) * (W - pad.l - pad.r)
  const yScale = (v: number) => pad.t + (1 - (v - min) / range) * (H - pad.t - pad.b)

  const points = data.map((d, i) => `${xScale(i)},${yScale(d.count)}`).join(' ')
  const area = [
    `${xScale(0)},${H - pad.b}`,
    ...data.map((d, i) => `${xScale(i)},${yScale(d.count)}`),
    `${xScale(data.length - 1)},${H - pad.b}`,
  ].join(' ')

  // Only show every Nth label to avoid crowding
  const step = Math.ceil(data.length / 6)
  const labelIdxs = data.map((_, i) => i).filter(i => i % step === 0 || i === data.length - 1)

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 130 }} preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A90E2" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#4A90E2" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Gridlines */}
        {[0.25, 0.5, 0.75].map(r => (
          <line
            key={r}
            x1={pad.l} y1={pad.t + r * (H - pad.t - pad.b)}
            x2={W - pad.r} y2={pad.t + r * (H - pad.t - pad.b)}
            stroke="#F1F5F9" strokeWidth="1"
          />
        ))}
        <polygon points={area} fill="url(#lineGrad)" />
        <polyline
          points={points}
          fill="none" stroke="#4A90E2" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"
        />
        {/* Dots at label positions */}
        {labelIdxs.map(i => (
          <g key={i}>
            <circle cx={xScale(i)} cy={yScale(data[i].count)} r="3.5" fill="#4A90E2" />
            <text
              x={xScale(i)} y={H - 6}
              textAnchor="middle" fontSize="8" fill="#94A3B8" fontFamily="inherit"
            >
              {data[i].day}
            </text>
          </g>
        ))}
        {/* Y labels */}
        <text x={pad.l - 4} y={pad.t + 4} textAnchor="end" fontSize="8" fill="#94A3B8">{max}</text>
        <text x={pad.l - 4} y={H - pad.b + 4} textAnchor="end" fontSize="8" fill="#94A3B8">{min}</text>
      </svg>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: stats, loading: statsLoading, error: statsError, refetch } = useDashboardStats()
  const { data: growth, loading: growthLoading } = useUserGrowth()
  const { data: pending } = usePendingListings()

  if (statsError) return <ErrorState message={statsError} onRetry={refetch} />

  return (
    <div className="space-y-6 animate-slide-up">

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Listings"
          value={statsLoading ? '—' : (stats?.total_listings ?? 0).toLocaleString()}
          icon={ShoppingBag}
          color="blue"
          sub="All time across campuses"
          loading={statsLoading}
        />
        <StatCard
          title="Pending Review"
          value={statsLoading ? '—' : (stats?.pending_listings ?? 0).toLocaleString()}
          icon={TrendingUp}
          color="amber"
          sub="Awaiting your approval"
          loading={statsLoading}
        />
        <StatCard
          title="Approved Today"
          value={statsLoading ? '—' : (stats?.approved_today ?? 0).toLocaleString()}
          icon={ShoppingBag}
          color="emerald"
          sub="In the last 24 hours"
          loading={statsLoading}
        />
        <StatCard
          title="Active Reps"
          value={statsLoading ? '—' : (stats?.active_campus_reps ?? 0).toLocaleString()}
          icon={Shield}
          color="violet"
          sub="Verified campus reps"
          loading={statsLoading}
        />
      </div>

      {/* Chart + Pending Queue side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Growth Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <p className="font-bold text-slate-800">New User Registrations</p>
              <p className="text-xs text-slate-400 mt-0.5">Last 30 days from your campus</p>
            </div>
          </CardHeader>
          <CardBody>
            {growthLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : (
              <GrowthChart data={growth ?? []} />
            )}
          </CardBody>
        </Card>

        {/* Quick pending listings */}
        <Card>
          <CardHeader>
            <p className="font-bold text-slate-800">Approval Queue</p>
            {pending?.length ? (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {pending.length}
              </span>
            ) : null}
          </CardHeader>
          <div className="divide-y divide-slate-100">
            {!pending?.length ? (
              <div className="px-5 py-8 text-center text-slate-400 text-sm">
                ✅ Queue is clear
              </div>
            ) : (
              pending.slice(0, 5).map(listing => (
                <div key={listing.id} className="px-5 py-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{listing.title}</p>
                    <p className="text-xs text-slate-400 truncate">{listing.user_email} · {listing.campus}</p>
                  </div>
                  <Badge label={listing.type} variant={listing.type} />
                </div>
              ))
            )}
          </div>
          {(pending?.length ?? 0) > 5 && (
            <div className="px-5 py-3 border-t border-slate-100">
              <a href="/moderation" className="text-xs text-plug-600 font-semibold hover:underline">
                View all {pending!.length} pending →
              </a>
            </div>
          )}
        </Card>
      </div>

      {/* System status */}
      <Card>
        <CardBody className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span className="text-xs text-slate-500 font-medium">Supabase: Connected</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span className="text-xs text-slate-500 font-medium">RLS Policies: Active</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-plug-400 animate-pulse-dot" />
            <span className="text-xs text-slate-500 font-medium">Moderation: Running</span>
          </div>
          <p className="text-xs text-slate-300 ml-auto">
            Campus Plug Admin v1.0 · by Kamaldeen Muhammad
          </p>
        </CardBody>
      </Card>
    </div>
  )
}
