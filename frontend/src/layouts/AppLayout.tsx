import {
  Suspense,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'

import { AppSidebar } from '@/components/app-sidebar'
import { HeaderTabsProvider } from '@/components/header-tabs-provider'
import { DashboardSkeleton } from '@/components/shared/DashboardSkeleton'
import { SiteHeader } from '@/components/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AiAssistantSidebar } from '@/features/ai-assistant/AiAssistantSidebar'
import { ProviderActivitySidebar } from '@/features/provider/sidebar/ProviderActivitySidebar'
import { FAST_TRANSITION } from '@/lib/motion'
import { getRoleFromPathname } from '@/routes/navigation'

interface LayoutProps {
  children?: ReactNode
}

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)'
const AI_SIDEBAR_STORAGE_KEY = 'skilltrack-ai-open'

function readStoredAiOpen(fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(AI_SIDEBAR_STORAGE_KEY)
    if (raw === 'true') return true
    if (raw === 'false') return false
  } catch {
    // Ignore storage access errors
  }
  return fallback
}

function writeStoredAiOpen(open: boolean) {
  try {
    localStorage.setItem(AI_SIDEBAR_STORAGE_KEY, String(open))
  } catch {
    // Ignore storage access errors
  }
}

function subscribeDesktopMedia(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_MEDIA_QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches
}

function getDesktopServerSnapshot() {
  return true
}

export function AppLayout({ children }: LayoutProps) {
  const { pathname } = useLocation()
  const activeRole = getRoleFromPathname(pathname)
  const isDesktop = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  )
  const [aiOpen, setAiOpenState] = useState<boolean>(() => {
    const isInitialDesktop =
      typeof window !== 'undefined'
        ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches
        : true
    return isInitialDesktop ? readStoredAiOpen(true) : false
  })

  const setAiOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setAiOpenState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next
      if (isDesktop) {
        writeStoredAiOpen(resolved)
      }
      return resolved
    })
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === 'i' &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        setAiOpenState((prev) => {
          const next = !prev
          if (isDesktop) {
            writeStoredAiOpen(next)
          }
          return next
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDesktop])

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset className={isDesktop && aiOpen ? 'min-w-0 lg:mr-0!' : 'min-w-0'}>
        <HeaderTabsProvider>
          <SiteHeader aiOpen={aiOpen} onToggleAi={() => setAiOpen((prev) => !prev)} />
          <div className="flex flex-1 flex-col">
            <div className="@container/main mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={FAST_TRANSITION}
                className="flex flex-1 flex-col gap-4 py-4 md:gap-6 md:py-6"
              >
                <Suspense fallback={<DashboardSkeleton />}>
                  {children ?? <Outlet />}
                </Suspense>
              </motion.div>
            </div>
          </div>
        </HeaderTabsProvider>
      </SidebarInset>
      {activeRole === 'provider' ? (
        <ProviderActivitySidebar
          open={aiOpen}
          isDesktop={isDesktop}
          onOpenChange={setAiOpen}
        />
      ) : (
        <AiAssistantSidebar
          open={aiOpen}
          isDesktop={isDesktop}
          onOpenChange={setAiOpen}
        />
      )}
    </SidebarProvider>
  )
}
