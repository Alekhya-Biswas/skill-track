import { useCallback, useState, type ReactNode } from 'react'

import {
  HeaderTabsContext,
  type HeaderTabCounts,
} from '@/context/HeaderTabsContext'

export function HeaderTabsProvider({ children }: { children: ReactNode }) {
  const [countsByPath, setCountsByPath] = useState<
    Record<string, HeaderTabCounts | undefined>
  >({})

  const setTabCounts = useCallback(
    (pathname: string, counts: HeaderTabCounts) => {
      setCountsByPath((prev) => ({
        ...prev,
        [pathname]: counts,
      }))
    },
    [],
  )

  const clearTabCounts = useCallback((pathname: string) => {
    setCountsByPath((prev) => {
      if (!(pathname in prev)) return prev
      const next = { ...prev }
      delete next[pathname]
      return next
    })
  }, [])

  return (
    <HeaderTabsContext.Provider
      value={{ countsByPath, setTabCounts, clearTabCounts }}
    >
      {children}
    </HeaderTabsContext.Provider>
  )
}
