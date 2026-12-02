import { useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Tabs } from '@/components/ui/tabs'
import {
  getActiveFeedbackAuthor,
  isFeedbackOwnedByRole,
  loadFeedbackItems,
  saveFeedbackItems,
  type FeedbackCategory,
  type FeedbackEntry,
  type FeedbackTabValue,
} from '@/features/feedback/feedback-data'
import { FeedbackComposerCard } from '@/features/feedback/FeedbackComposerCard'
import { FeedbackFeedSection } from '@/features/feedback/FeedbackFeedSection'
import { FeedbackSummaryCards } from '@/features/feedback/FeedbackSummaryCards'
import { useHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { toDateKey } from '@/lib/calendar'
import { getRoleFromPathname } from '@/routes/navigation'

function resolveFeedbackTab(rawTab: string | null): FeedbackTabValue {
  if (
    rawTab === 'all' ||
    rawTab === 'students' ||
    rawTab === 'providers' ||
    rawTab === 'mine'
  ) {
    return rawTab
  }
  return 'all'
}

export default function CommonFeedbackPage() {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveFeedbackTab(searchParams.get('tab'))

  const roleKey = getRoleFromPathname(pathname)
  const { authorRole, authorName, roleLabel } = useMemo(
    () => getActiveFeedbackAuthor(roleKey),
    [roleKey],
  )

  const [items, setItems] = useState<FeedbackEntry[]>(loadFeedbackItems)

  const tabCounts = useMemo(
    () => ({
      all: items.length,
      students: items.filter((item) => item.authorRole === 'student').length,
      providers: items.filter((item) => item.authorRole === 'provider').length,
      mine: items.filter((item) =>
        isFeedbackOwnedByRole(item, authorRole, authorName),
      ).length,
    }),
    [authorName, authorRole, items],
  )

  useHeaderTabCounts(pathname, tabCounts)

  const switchTab = (nextTab: FeedbackTabValue) => {
    setSearchParams({ tab: nextTab }, { replace: true })
  }

  const updateAndPersist = (
    updater: (prev: FeedbackEntry[]) => FeedbackEntry[],
  ) => {
    setItems((prev) => {
      const next = updater(prev)
      saveFeedbackItems(next)
      return next
    })
  }

  const handleSubmitFeedback = (payload: {
    category: FeedbackCategory
    targetContext: string
    rating: number
    subject: string
    message: string
  }) => {
    const newEntry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      authorName,
      authorRole,
      category: payload.category,
      targetContext: payload.targetContext,
      rating: payload.rating,
      subject: payload.subject,
      message: payload.message,
      createdAt: toDateKey(new Date()),
      status: 'Submitted',
      upvotes: 1,
      upvotedByRoles: [authorRole],
    }

    updateAndPersist((prev) => [newEntry, ...prev])
    toast.success(`Feedback submitted as ${roleLabel}.`)
  }

  const handleToggleUpvote = (id: string) => {
    updateAndPersist((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const alreadyUpvoted = item.upvotedByRoles.includes(authorRole)
        const nextRoles = alreadyUpvoted
          ? item.upvotedByRoles.filter((r) => r !== authorRole)
          : [...item.upvotedByRoles, authorRole]
        return {
          ...item,
          upvotes: Math.max(0, item.upvotes + (alreadyUpvoted ? -1 : 1)),
          upvotedByRoles: nextRoles,
        }
      }),
    )
  }

  const handleDeleteItem = (id: string) => {
    updateAndPersist((prev) => prev.filter((item) => item.id !== id))
    toast.success('Removed feedback entry.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <FeedbackSummaryCards
        items={items}
        activeRole={authorRole}
        authorName={authorName}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            switchTab(resolveFeedbackTab(value))
          }
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 items-start gap-4 @3xl/main:grid-cols-[340px_1fr]">
          <FeedbackComposerCard
            activeRole={authorRole}
            authorName={authorName}
            roleLabel={roleLabel}
            onSubmitFeedback={handleSubmitFeedback}
          />

          <FeedbackFeedSection
            items={items}
            activeTab={activeTab}
            activeRole={authorRole}
            authorName={authorName}
            onToggleUpvote={handleToggleUpvote}
            onDeleteItem={handleDeleteItem}
          />
        </div>
      </Tabs>
    </div>
  )
}
