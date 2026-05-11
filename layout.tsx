'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { ToastContainer } from '@/components/ui'
import { useToast, usePendingListings, usePendingReps } from '@/hooks'

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/dashboard':  { title: 'Dashboard Overview',  subtitle: 'Live snapshot of Campus Plug activity' },
  '/moderation': { title: 'Marketplace Moderation', subtitle: 'Review and approve listings before they go live' },
  '/users':      { title: 'User Management',     subtitle: 'Search, verify, and manage all registered students' },
  '/reps':       { title: 'Campus Reps',          subtitle: 'Verify campus representative applications' },
}

// Toast context — exported so child pages can call it
import { createContext, useContext } from 'react'
type ShowToast = (msg: string, type?: 'success' | 'error' | 'info') => void
export const ToastCtx = createContext<ShowToast>(() => {})
export const useAppToast = () => useContext(ToastCtx)

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const { toasts, show: showToast, dismiss } = useToast()

  const { data: pendingListings } = usePendingListings()
  const { data: pendingReps } = usePendingReps()

  const meta = Object.entries(PAGE_META).find(([k]) => pathname.startsWith(k))?.[1]
    ?? { title: 'Admin Panel', subtitle: '' }

  return (
    <ToastCtx.Provider value={showToast}>
      <div className="flex min-h-screen">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          pendingCount={pendingListings?.length}
          repCount={pendingReps?.length}
        />

        {/* Main content — offset by sidebar width on desktop */}
        <div className="flex-1 flex flex-col lg:ml-60">
          <Topbar
            title={meta.title}
            subtitle={meta.subtitle}
            onMenuClick={() => setSidebarOpen(true)}
          />
          <main className="flex-1 p-5 md:p-6 animate-fade-in">
            {children}
          </main>
        </div>
      </div>

      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastCtx.Provider>
  )
}
