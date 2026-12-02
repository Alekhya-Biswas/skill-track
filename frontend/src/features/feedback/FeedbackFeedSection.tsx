import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBuildingLine,
  RiDeleteBinLine,
  RiGraduationCapLine,
  RiSearchLine,
  RiStarFill,
  RiThumbUpFill,
  RiThumbUpLine,
} from '@remixicon/react'
import { cn } from 'cn'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FEEDBACK_CATEGORIES,
  isFeedbackOwnedByRole,
  type FeedbackAuthorRole,
  type FeedbackCategory,
  type FeedbackEntry,
  type FeedbackStatus,
  type FeedbackTabValue,
} from '@/features/feedback/feedback-data'
import { getInitials } from '@/lib/utils'

type SortOption = 'recent' | 'helpful' | 'rating'

const STATUS_BADGE_VARIANTS: Record<
  FeedbackStatus,
  'default' | 'secondary' | 'outline'
> = {
  Resolved: 'default',
  Planned: 'secondary',
  'Under Review': 'secondary',
  Submitted: 'outline',
}

interface FeedbackFeedSectionProps {
  items: FeedbackEntry[]
  activeTab: FeedbackTabValue
  activeRole: FeedbackAuthorRole
  authorName: string
  onToggleUpvote: (id: string) => void
  onDeleteItem: (id: string) => void
}

export function FeedbackFeedSection({
  items,
  activeTab,
  activeRole,
  authorName,
  onToggleUpvote,
  onDeleteItem,
}: FeedbackFeedSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('recent')

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = items.filter((item) => {
      if (activeTab === 'students' && item.authorRole !== 'student') {
        return false
      }
      if (activeTab === 'providers' && item.authorRole !== 'provider') {
        return false
      }
      if (
        activeTab === 'mine' &&
        !isFeedbackOwnedByRole(item, activeRole, authorName)
      ) {
        return false
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false
      }
      if (!query) return true
      return (
        item.subject.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query) ||
        item.authorName.toLowerCase().includes(query) ||
        item.targetContext.toLowerCase().includes(query)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'helpful') {
        return b.upvotes - a.upvotes
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating
      }
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [
    activeRole,
    activeTab,
    authorName,
    categoryFilter,
    items,
    searchQuery,
    sortBy,
  ])

  const tabHeadingMap: Record<FeedbackTabValue, string> = {
    all: 'All Student & Provider Feedback',
    students: 'Student Feedback',
    providers: 'Course Provider Feedback',
    mine: 'Your Submitted Feedback',
  }

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{tabHeadingMap[activeTab]}</CardTitle>
            <CardDescription>
              {visibleItems.length}{' '}
              {visibleItems.length === 1 ? 'submission' : 'submissions'} shown
            </CardDescription>
          </div>
        </div>

        <TabsList className="w-full overflow-x-auto lg:hidden">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="providers">Providers</TabsTrigger>
          <TabsTrigger value="mine">Mine</TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_170px_140px]">
          <div className="relative">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search feedback, topics, or authors..."
              aria-label="Search feedback"
              className="pl-8"
            />
          </div>

          <Select
            value={categoryFilter}
            onValueChange={(value) => {
              if (value) setCategoryFilter(value)
            }}
          >
            <SelectTrigger aria-label="Filter by category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {FEEDBACK_CATEGORIES.map((category: FeedbackCategory) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(value) => {
              if (value) setSortBy(value as SortOption)
            }}
          >
            <SelectTrigger aria-label="Sort feedback" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="helpful">Most Helpful</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No matching feedback found</p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your filters or submit new feedback using the form.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item) => {
              const isOwn = isFeedbackOwnedByRole(item, activeRole, authorName)
              const hasUpvoted = item.upvotedByRoles.includes(activeRole)

              return (
                <InteractiveCardFrame
                  key={item.id}
                  className="flex flex-col gap-3 rounded-lg border bg-card p-3.5 text-card-foreground"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="text-xs">
                          {getInitials(item.authorName, 'FB')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {item.authorName}
                          </span>
                          <Badge
                            variant="outline"
                            className="h-4.5 gap-1 px-1.5 text-[10px] font-normal"
                          >
                            {item.authorRole === 'provider' ? (
                              <RiBuildingLine className="size-2.5 text-primary" />
                            ) : (
                              <RiGraduationCapLine className="size-2.5 text-primary" />
                            )}
                            <span>
                              {item.authorRole === 'provider'
                                ? 'Course Provider'
                                : 'Student'}
                            </span>
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="h-4.5 px-1.5 text-[10px] font-normal"
                          >
                            {item.category}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          Area: {item.targetContext} · {item.createdAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-1.5 py-0.5 text-xs font-semibold tabular-nums">
                        <RiStarFill className="size-3 text-amber-500" />
                        {item.rating.toFixed(1)}
                      </span>
                      <Badge
                        variant={STATUS_BADGE_VARIANTS[item.status]}
                        className="text-[10px]"
                      >
                        {item.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold leading-snug">
                      {item.subject}
                    </h3>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t pt-2.5">
                    <ActionTooltip
                      label={
                        hasUpvoted ? 'Remove helpful vote' : 'Mark as helpful'
                      }
                    >
                      <Button
                        type="button"
                        variant={hasUpvoted ? 'secondary' : 'outline'}
                        size="xs"
                        aria-pressed={hasUpvoted}
                        onClick={() => onToggleUpvote(item.id)}
                        className={cn(
                          'gap-1.5 tabular-nums',
                          hasUpvoted && 'border-primary/40 text-primary',
                        )}
                      >
                        {hasUpvoted ? (
                          <RiThumbUpFill className="size-3.5" />
                        ) : (
                          <RiThumbUpLine className="size-3.5" />
                        )}
                        <span>Helpful ({item.upvotes})</span>
                      </Button>
                    </ActionTooltip>

                    {isOwn ? (
                      <ActionTooltip label="Withdraw your feedback">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => onDeleteItem(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <RiDeleteBinLine className="size-3.5" />
                          <span>Remove</span>
                        </Button>
                      </ActionTooltip>
                    ) : null}
                  </div>
                </InteractiveCardFrame>
              )
            })}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  )
}
