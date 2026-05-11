'use client'

import { ReactNode, useEffect } from 'react'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { clsx } from 'clsx'
import type { Toast } from '@/types'
import type { ListingStatus, VerificationStatus } from '@/types'

// ─── Badge ────────────────────────────────────────────────────────────────────

const badgeVariants: Record<string, string> = {
  pending:   'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  verified:  'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  approved:  'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  rejected:  'bg-red-50 text-red-700 ring-1 ring-red-200',
  sold:      'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  marketplace: 'bg-plug-50 text-plug-700 ring-1 ring-plug-200',
  service:   'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  housing:   'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  rep:       'bg-plug-50 text-plug-700 ring-1 ring-plug-200',
  default:   'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
}

interface BadgeProps {
  label: string
  variant?: string
  dot?: boolean
}

export function Badge({ label, variant, dot = false }: BadgeProps) {
  const cls = badgeVariants[variant ?? label.toLowerCase()] ?? badgeVariants.default
  return (
    <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold', cls)}>
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
      )}
      {label}
    </span>
  )
}

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'danger' | 'success' | 'outline'
  size?: 'sm' | 'md'
  disabled?: boolean
  loading?: boolean
  className?: string
  type?: 'button' | 'submit'
}

const btnBase = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed select-none'

const btnVariants = {
  primary: 'bg-plug-500 hover:bg-plug-600 text-white shadow-sm hover:shadow-md active:scale-[0.98]',
  ghost:   'bg-transparent hover:bg-slate-100 text-slate-600 border border-slate-200 active:scale-[0.98]',
  danger:  'bg-red-50 hover:bg-red-500 text-red-600 hover:text-white border border-red-200 active:scale-[0.98]',
  success: 'bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-200 active:scale-[0.98]',
  outline: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-card active:scale-[0.98]',
}

const btnSizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
}

export function Button({
  children, onClick, variant = 'primary', size = 'md',
  disabled, loading, className, type = 'button',
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={clsx(btnBase, btnVariants[variant], btnSizes[size], className)}
    >
      {loading ? <Spinner size={14} /> : null}
      {children}
    </button>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export function Card({ children, className, hover }: CardProps) {
  return (
    <div className={clsx(
      'bg-white rounded-xl border border-slate-200 shadow-card',
      hover && 'hover:shadow-card-hover transition-shadow duration-200',
      className
    )}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={clsx('px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3', className)}>
      {children}
    </div>
  )
}

export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('p-5', className)}>{children}</div>
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

export function Spinner({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={clsx('animate-spin text-plug-500', className)}
      style={{ width: size, height: size }}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <p className="font-semibold text-slate-700 text-base">{title}</p>
      {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
    </div>
  )
}

// ─── Error State ──────────────────────────────────────────────────────────────

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <div className="text-4xl">⚠️</div>
      <p className="font-semibold text-red-600">Something went wrong</p>
      <p className="text-slate-500 text-sm max-w-sm">{message}</p>
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry}>Try again</Button>
      )}
    </div>
  )
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse bg-slate-100 rounded-lg', className)} />
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="w-8 h-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-2.5 w-28" />
          </div>
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-7 w-20" />
        </div>
      ))}
    </div>
  )
}

// ─── Toast Container ──────────────────────────────────────────────────────────

const toastIcons = {
  success: <CheckCircle size={15} />,
  error:   <AlertCircle size={15} />,
  info:    <Info size={15} />,
}

const toastColors = {
  success: 'bg-emerald-600',
  error:   'bg-red-600',
  info:    'bg-slate-800',
}

export function ToastContainer({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: string) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={clsx(
            'flex items-center gap-3 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-modal pointer-events-auto animate-slide-up',
            toastColors[t.type]
          )}
        >
          {toastIcons[t.type]}
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="ml-2 opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

interface ConfirmModalProps {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  title, message, confirmLabel = 'Confirm',
  danger, onConfirm, onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onCancel])

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[500] flex items-center justify-center animate-fade-in"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl shadow-modal p-6 max-w-sm w-[90%] animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="font-bold text-slate-800 text-lg mb-2">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()

  const colors = [
    'bg-plug-100 text-plug-700',
    'bg-violet-100 text-violet-700',
    'bg-emerald-100 text-emerald-700',
    'bg-orange-100 text-orange-700',
    'bg-rose-100 text-rose-700',
  ]
  const color = colors[(name.charCodeAt(0) || 0) % colors.length]

  return (
    <div className={clsx(
      'rounded-full flex items-center justify-center font-bold flex-shrink-0',
      size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm',
      color
    )}>
      {initials}
    </div>
  )
}

// ─── Search Input ─────────────────────────────────────────────────────────────

interface SearchInputProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}

export function SearchInput({ value, onChange, placeholder = 'Search…' }: SearchInputProps) {
  return (
    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 w-64 focus-within:ring-2 focus-within:ring-plug-300 focus-within:border-plug-400 transition-all">
      <svg className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none w-full"
      />
      {value && (
        <button onClick={() => onChange('')} className="text-slate-400 hover:text-slate-600">
          <X size={13} />
        </button>
      )}
    </div>
  )
}
