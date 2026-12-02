import { useContext, useEffect } from 'react'

import {
  HeaderTabsContext,
  type HeaderTabCounts,
} from '@/context/HeaderTabsContext'

export function useHeaderTabCounts(
  pathname: string,
  counts: HeaderTabCounts,
) {
  const context = useContext(HeaderTabsContext)
  const setTabCounts = context?.setTabCounts
  const clearTabCounts = context?.clearTabCounts

  const serialized = Object.entries(counts)
    .filter(([, count]) => typeof count === 'number' && count > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => `${key}:${count}`)
    .join('|')

  useEffect(() => {
    if (!setTabCounts) return

    const next: HeaderTabCounts = {}
    if (serialized) {
      for (const entry of serialized.split('|')) {
        const [key, rawCount] = entry.split(':')
        const parsed = Number(rawCount)
        if (key && Number.isFinite(parsed) && parsed > 0) {
          next[key] = parsed
        }
      }
    }

    setTabCounts(pathname, next)
  }, [pathname, serialized, setTabCounts])

  useEffect(() => {
    return () => {
      clearTabCounts?.(pathname)
    }
  }, [pathname, clearTabCounts])
}

export function useResolvedHeaderTabCounts(pathname: string): HeaderTabCounts {
  const context = useContext(HeaderTabsContext)
  return context?.countsByPath[pathname] ?? {}
}
