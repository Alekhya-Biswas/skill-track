import { useMemo, useState } from 'react'
import {
  RiAlertLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiArrowRightUpLine,
  RiCalendarEventLine,
  RiCheckDoubleLine,
  RiCloseLine,
  RiNotification3Line,
} from '@remixicon/react'
import { useNavigate } from 'react-router-dom'
import { cn } from 'cn'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { RightSidebarShell } from '@/components/shared/RightSidebarShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  INITIAL_PROVIDER_NOTIFICATIONS,
  WEEKDAY_SHORT_LABELS,
  buildMonthGrid,
  buildProviderScheduleEvents,
  toDateKey,
  type ProviderNotificationItem,
} from '@/features/provider/sidebar/provider-sidebar-data'

interface ProviderActivitySidebarProps {
  open: boolean
  isDesktop: boolean
  onOpenChange: (open: boolean) => void
}

export function ProviderActivitySidebar({
  open,
  isDesktop,
  onOpenChange,
}: ProviderActivitySidebarProps) {
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const todayKey = toDateKey(today)

  const [monthCursor, setMonthCursor] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  )
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey)
  const [notifications, setNotifications] = useState<ProviderNotificationItem[]>(
    INITIAL_PROVIDER_NOTIFICATIONS,
  )

  const events = useMemo(() => buildProviderScheduleEvents(today), [today])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof events>()
    for (const evt of events) {
      const list = map.get(evt.dateKey)
      if (list) {
        list.push(evt)
      } else {
        map.set(evt.dateKey, [evt])
      }
    }
    return map
  }, [events])

  const monthCells = useMemo(() => buildMonthGrid(monthCursor), [monthCursor])
  const selectedEvents = eventsByDate.get(selectedDateKey) ?? []
  const unreadCount = notifications.filter((item) => item.unread).length

  const monthLabel = monthCursor.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const selectedDateLabel = useMemo(() => {
    if (selectedDateKey === todayKey) return 'Today'
    const parsed = new Date(`${selectedDateKey}T00:00:00`)
    if (Number.isNaN(parsed.getTime())) return selectedDateKey
    return parsed.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }, [selectedDateKey, todayKey])

  const isViewingCurrentMonth =
    monthCursor.getFullYear() === today.getFullYear() &&
    monthCursor.getMonth() === today.getMonth()

  const shiftMonth = (delta: number) => {
    setMonthCursor(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1),
    )
  }

  const jumpToToday = () => {
    setMonthCursor(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelectedDateKey(todayKey)
  }

  const navigateFromSidebar = (route: string) => {
    navigate(route)
    if (!isDesktop) {
      onOpenChange(false)
    }
  }

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    )
  }

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })))
  }

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id))
  }

  const panelContent = (
    <div className="flex size-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex flex-col gap-1 p-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <RiCalendarEventLine className="size-5 shrink-0 text-sidebar-primary" />
            <span className="truncate text-base font-semibold">
              Schedule &amp; Alerts
            </span>
          </div>

          {!isDesktop ? (
            <ActionTooltip label="Close schedule & alerts" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                onClick={() => onOpenChange(false)}
                aria-label="Close Schedule and Alerts"
              >
                <RiCloseLine className="size-4" />
              </Button>
            </ActionTooltip>
          ) : null}
        </div>
        <div className="px-0.5 text-xs font-medium text-sidebar-foreground/70">
          Provider calendar &amp; important updates
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2">
        <div className="flex flex-col gap-2.5 rounded-lg border border-sidebar-border bg-background p-2.5 text-card-foreground">
          <div className="flex items-center justify-between gap-1">
            <ActionTooltip label="Previous month" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <RiArrowLeftSLine />
              </Button>
            </ActionTooltip>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold">{monthLabel}</span>
              {!isViewingCurrentMonth || selectedDateKey !== todayKey ? (
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="rounded px-1.5 py-0.5 text-[10px] font-medium text-primary hover:bg-muted"
                >
                  Today
                </button>
              ) : null}
            </div>

            <ActionTooltip label="Next month" side="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <RiArrowRightSLine />
              </Button>
            </ActionTooltip>
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center">
            {WEEKDAY_SHORT_LABELS.map((weekday) => (
              <div
                key={weekday}
                className="py-1 text-[10px] font-medium text-muted-foreground"
              >
                {weekday}
              </div>
            ))}

            {monthCells.map((cell) => {
              const isSelected = cell.dateKey === selectedDateKey
              const isToday = cell.dateKey === todayKey
              const hasEvents = eventsByDate.has(cell.dateKey)

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => {
                    setSelectedDateKey(cell.dateKey)
                    if (!cell.inCurrentMonth) {
                      setMonthCursor(
                        new Date(
                          cell.date.getFullYear(),
                          cell.date.getMonth(),
                          1,
                        ),
                      )
                    }
                  }}
                  aria-label={cell.date.toDateString()}
                  aria-pressed={isSelected}
                  className={cn(
                    'relative flex h-7 flex-col items-center justify-center rounded-md text-[11px] tabular-nums transition-colors',
                    !cell.inCurrentMonth && 'text-muted-foreground/45',
                    cell.inCurrentMonth && 'text-foreground hover:bg-muted',
                    isToday &&
                      !isSelected &&
                      'border border-primary/60 font-semibold',
                    isSelected &&
                      'bg-primary font-semibold text-primary-foreground hover:bg-primary/90',
                  )}
                >
                  <span>{cell.date.getDate()}</span>
                  {hasEvents ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute bottom-0.5 size-1 rounded-full',
                        isSelected ? 'bg-primary-foreground' : 'bg-primary',
                      )}
                    />
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-1.5 border-t pt-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-foreground">
                {selectedDateLabel}
              </span>
              <span className="text-muted-foreground">
                {selectedEvents.length}{' '}
                {selectedEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            {selectedEvents.length === 0 ? (
              <p className="py-1 text-[11px] text-muted-foreground">
                No scheduled milestones for this date.
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {selectedEvents.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => {
                      if (evt.route) navigateFromSidebar(evt.route)
                    }}
                    className="flex flex-col gap-0.5 rounded-md border bg-muted/30 px-2 py-1.5 text-left transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-[11px] font-medium text-foreground">
                        {evt.title}
                      </span>
                      <RiArrowRightUpLine className="size-3 shrink-0 text-muted-foreground" />
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {evt.timeLabel} · {evt.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <RiNotification3Line className="size-3.5 text-primary" />
              <span className="text-xs font-semibold">
                Important Notifications
              </span>
              {unreadCount > 0 ? (
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                  {unreadCount}
                </Badge>
              ) : null}
            </div>

            {unreadCount > 0 ? (
              <ActionTooltip label="Mark all notifications read" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={markAllRead}
                  aria-label="Mark all notifications read"
                >
                  <RiCheckDoubleLine className="size-3.5" />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          {notifications.length === 0 ? (
            <div className="rounded-lg border border-dashed border-sidebar-border bg-background p-4 text-center text-xs text-muted-foreground">
              All notifications cleared.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex flex-col gap-1.5 rounded-lg border bg-background p-2.5 text-xs text-card-foreground transition-colors',
                    item.unread
                      ? 'border-sidebar-border'
                      : 'border-sidebar-border/60 opacity-85',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      {item.priority === 'urgent' ? (
                        <RiAlertLine className="size-3.5 shrink-0 text-destructive" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'size-2 shrink-0 rounded-full',
                            item.unread
                              ? 'bg-primary'
                              : 'bg-muted-foreground/40',
                          )}
                        />
                      )}
                      <span className="truncate font-semibold text-foreground">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="text-[10px] text-muted-foreground">
                        {item.timeAgo}
                      </span>
                      <ActionTooltip label="Dismiss alert" side="left">
                        <button
                          type="button"
                          onClick={() => dismissNotification(item.id)}
                          aria-label={`Dismiss ${item.title}`}
                          className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <RiCloseLine className="size-3" />
                        </button>
                      </ActionTooltip>
                    </div>
                  </div>

                  <p className="leading-relaxed text-[11px] text-muted-foreground">
                    {item.description}
                  </p>

                  {item.route && item.actionLabel ? (
                    <div className="flex items-center justify-between pt-0.5">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          markRead(item.id)
                          if (item.route) navigateFromSidebar(item.route)
                        }}
                      >
                        {item.actionLabel}
                        <RiArrowRightUpLine />
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <RightSidebarShell
      open={open}
      isDesktop={isDesktop}
      onOpenChange={onOpenChange}
      ariaLabel="Provider schedule and notifications"
      sheetTitle="Schedule & Alerts"
      sheetDescription="View upcoming course milestones and important provider notifications."
    >
      {panelContent}
    </RightSidebarShell>
  )
}
