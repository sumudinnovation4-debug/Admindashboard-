'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import {
  LayoutDashboard, Users, ShoppingBag, Shield, X, Zap
} from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Overview',      href: '/dashboard',    icon: LayoutDashboard },
  { label: 'Moderation',    href: '/moderation',   icon: ShoppingBag,   badge: 'pending' },
  { label: 'Users',         href: '/users',        icon: Users },
  { label: 'Campus Reps',   href: '/reps',         icon: Shield,        badge: 'reps' },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  pendingCount?: number
  repCount?: number
}

export function Sidebar({ isOpen, onClose, pendingCount, repCount }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={clsx(
        'fixed top-0 left-0 bottom-0 w-60 bg-slate-900 flex flex-col z-50',
        'transition-transform duration-250 ease-in-out',
        'lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>

        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-plug-500 rounded-lg flex items-center justify-center text-white">
              <Zap size={16} fill="currentColor" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">Campus Plug</p>
              <p className="text-slate-500 text-[10px] font-medium">Admin Panel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-500 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest px-3 pb-2">
            Management
          </p>
          {NAV_ITEMS.map(({ label, href, icon: Icon, badge }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            const badgeCount = badge === 'pending' ? pendingCount : badge === 'reps' ? repCount : undefined

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-plug-500 text-white'
                    : 'text-slate-400 hover:bg-white/6 hover:text-white'
                )}
              >
                <Icon size={16} />
                <span className="flex-1">{label}</span>
                {badgeCount != null && badgeCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {badgeCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Admin Profile */}
        <div className="px-4 py-4 border-t border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-plug-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
              KM
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">Kamaldeen Muhammad</p>
              <p className="text-slate-500 text-[10px]">Super Admin</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
