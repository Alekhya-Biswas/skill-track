import { RiLayoutRightLine } from '@remixicon/react'
import { cn } from 'cn'
import { motion } from 'framer-motion'
import { useLocation, useSearchParams } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  SidebarTrigger,
  useSidebar,
  type SidebarMode,
} from '@/components/ui/sidebar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useResolvedHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { FAST_TRANSITION } from '@/lib/motion'
import { getPageTitleFromPathname } from '@/routes/navigation'
import {
  getPageTabsForPathname,
  resolveActivePageTab,
} from '@/routes/page-tabs'

interface SiteHeaderProps {
  aiOpen?: boolean
  onToggleAi?: () => void
}

const SIDEBAR_TRIGGER_TOOLTIPS: Record<SidebarMode, string> = {
  expanded: 'Sidebar: Opened (click for icons only, Ctrl+B)',
  icon: 'Sidebar: Icons only (click to hide, Ctrl+B)',
  hidden: 'Sidebar: Hidden (click to open, Ctrl+B)',
}

export function SiteHeader({ aiOpen = false, onToggleAi }: SiteHeaderProps) {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { isMobile, mode } = useSidebar()
  const pageTitle = getPageTitleFromPathname(pathname)
  const tabsConfig = getPageTabsForPathname(pathname)
  const tabCounts = useResolvedHeaderTabCounts(pathname)

  const activeTab = tabsConfig
    ? resolveActivePageTab(tabsConfig, searchParams.get('tab'))
    : ''

  const handleTabChange = (value: string) => {
    if (!tabsConfig || typeof value !== 'string') return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', value)
        return next
      },
      { replace: true },
    )
  }

  const leftSlot = (
    <div
      className={cn(
        'flex h-(--header-height) min-w-0 items-center gap-1 lg:gap-2',
        tabsConfig?.wideSingleRow
          ? '@[980px]/header:justify-self-start'
          : tabsConfig
            ? '@[820px]/header:justify-self-start'
            : '',
      )}
    >
      <ActionTooltip
        label={
          isMobile
            ? 'Toggle menu sidebar (Ctrl+B)'
            : SIDEBAR_TRIGGER_TOOLTIPS[mode]
        }
        side="bottom"
      >
        <SidebarTrigger className="-ml-1 shrink-0" />
      </ActionTooltip>
      <Separator
        orientation="vertical"
        className="mx-1.5 h-4 shrink-0 data-vertical:self-auto sm:mx-2"
      />
      <h1 className="truncate text-base font-medium">{pageTitle}</h1>
    </div>
  )

  const rightSlot = (
    <div
      className={cn(
        'ml-auto flex h-(--header-height) shrink-0 items-center gap-1.5 sm:gap-2',
        tabsConfig?.wideSingleRow
          ? '@[980px]/header:ml-0 @[980px]/header:justify-self-end'
          : tabsConfig
            ? '@[820px]/header:ml-0 @[820px]/header:justify-self-end'
            : '',
      )}
    >
      {onToggleAi ? (
        <ActionTooltip
          label={
            aiOpen ? 'Hide AI sidebar (Ctrl+I)' : 'Open AI sidebar (Ctrl+I)'
          }
          side="bottom"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="-mr-1"
            onClick={onToggleAi}
            aria-expanded={aiOpen}
            aria-label="Toggle AI Sidebar"
          >
            <RiLayoutRightLine />
            <span className="sr-only">Toggle AI Sidebar</span>
          </Button>
        </ActionTooltip>
      ) : null}
    </div>
  )

  return (
    <header className="@container/header sticky top-0 z-20 flex h-(--header-height) w-full min-w-0 shrink-0 items-center border-b bg-background/95 backdrop-blur-xs transition-[width,height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] md:rounded-t-xl">
      <div
        className={cn(
          'flex h-full w-full min-w-0 items-center justify-between gap-x-2 px-4 lg:px-6',
          tabsConfig?.wideSingleRow
            ? '@[980px]/header:grid @[980px]/header:grid-cols-[1fr_auto_1fr] @[980px]/header:gap-x-3'
            : tabsConfig
              ? '@[820px]/header:grid @[820px]/header:grid-cols-[1fr_auto_1fr] @[820px]/header:gap-x-3'
              : '',
        )}
      >
        {leftSlot}

        {tabsConfig ? (
          <div
            className={cn(
              'hidden justify-center justify-self-center',
              tabsConfig.wideSingleRow
                ? '@[980px]/header:flex'
                : '@[820px]/header:flex',
            )}
          >
            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                if (typeof value === 'string') {
                  handleTabChange(value)
                }
              }}
              className="w-fit"
            >
              <TabsList
                aria-label={`${pageTitle} sections`}
                className="flex h-8 w-fit items-center gap-0.5 rounded-lg bg-muted/80 p-[3px]"
              >
                {tabsConfig.tabs.map((tab) => {
                  const Icon = tab.icon
                  const count = tabCounts[tab.value]
                  const isActive = activeTab === tab.value
                  const tooltipText =
                    typeof count === 'number' && count > 0
                      ? `${tab.tooltip} (${count} ${count === 1 ? 'issue' : 'issues'})`
                      : tab.tooltip

                  return (
                    <ActionTooltip
                      key={tab.value}
                      label={tooltipText}
                      side="bottom"
                    >
                      <TabsTrigger
                        value={tab.value}
                        className="relative h-7 flex-none gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium data-active:border-transparent! data-active:bg-transparent! data-active:shadow-none!"
                      >
                        {isActive ? (
                          <motion.span
                            layoutId={`header-active-tab-${tabsConfig.id}`}
                            transition={FAST_TRANSITION}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-md bg-background shadow-xs dark:border dark:border-input dark:bg-input/40"
                          />
                        ) : null}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <Icon className="size-3.5 shrink-0" />
                          <span>{tab.label}</span>
                          {typeof count === 'number' && count > 0 ? (
                            <span className="text-[11px] font-semibold text-destructive">
                              ({count})
                            </span>
                          ) : null}
                        </span>
                      </TabsTrigger>
                    </ActionTooltip>
                  )
                })}
              </TabsList>
            </Tabs>
          </div>
        ) : null}

        {rightSlot}
      </div>
    </header>
  )
}
