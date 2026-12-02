import { createContext } from 'react'

export type HeaderTabCounts = Record<string, number | undefined>

export interface HeaderTabsContextValue {
  countsByPath: Record<string, HeaderTabCounts | undefined>
  setTabCounts: (pathname: string, counts: HeaderTabCounts) => void
  clearTabCounts: (pathname: string) => void
}

export const HeaderTabsContext = createContext<HeaderTabsContextValue | null>(
  null,
)
