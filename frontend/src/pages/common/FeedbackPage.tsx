import { useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Tabs, TabsContent } from '@/components/ui/tabs'
import {
  buildProviderCourseReviews,
  getActiveFeedbackAuthor,
  isFeedbackOwnedByRole,
  loadFeedbackItems,
  loadProviderReviewReplies,
  saveFeedbackItems,
  saveProviderReviewReplies,
  type FeedbackCategory,
  type FeedbackEntry,
  type FeedbackStatus,
  type FeedbackTabValue,
} from '@/features/feedback/feedback-data'
import { FeedbackComposerCard } from '@/features/feedback/FeedbackComposerCard'
import { FeedbackFeedSection } from '@/features/feedback/FeedbackFeedSection'
import { FeedbackSummaryCards } from '@/features/feedback/FeedbackSummaryCards'
import { ProviderCourseReviewsSection } from '@/features/feedback/ProviderCourseReviewsSection'
import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { useHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { toDateKey } from '@/lib/calendar'
import { getRoleFromPathname, type DashboardRoleKey } from '@/routes/navigation'

function resolveFeedbackTab(
  rawTab: string | null,
  roleKey: DashboardRoleKey,
): FeedbackTabValue {
  if (roleKey === 'provider') {
    if (rawTab === 'reviews' || rawTab === 'sent') return rawTab
    return 'reviews'
  }
  if (roleKey === 'admin') {
    if (
      rawTab === 'all' ||
      rawTab === 'students' ||
      rawTab === 'providers' ||
      rawTab === 'pending'
    ) {
      return rawTab
    }
    return 'all'
  }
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
  const roleKey = getRoleFromPathname(pathname)
  const activeTab = resolveFeedbackTab(searchParams.get('tab'), roleKey)

  const { authorRole, authorName, roleLabel } = useMemo(
    () => getActiveFeedbackAuthor(roleKey),
    [roleKey],
  )

  const [items, setItems] = useState<FeedbackEntry[]>(loadFeedbackItems)
  const [providerReplies, setProviderReplies] = useState<
    Record<string, string>
  >(loadProviderReviewReplies)

  const providerCourseReviews = useMemo(
    () =>
      roleKey === 'provider'
        ? buildProviderCourseReviews(INITIAL_PROVIDER_COURSES, providerReplies)
        : [],
    [providerReplies, roleKey],
  )

  const tabCounts = useMemo(() => {
    if (roleKey === 'provider') {
      return {
        reviews: providerCourseReviews.length,
        sent: items.filter((item) =>
          isFeedbackOwnedByRole(item, 'provider', authorName),
        ).length,
      }
    }
    if (roleKey === 'admin') {
      return {
        all: items.length,
        students: items.filter((item) => item.authorRole === 'student').length,
        providers: items.filter((item) => item.authorRole === 'provider').length,
        pending: items.filter(
          (item) =>
            item.status === 'Submitted' || item.status === 'Under Review',
        ).length,
      }
    }
    return {
      all: items.length,
      students: items.filter((item) => item.authorRole === 'student').length,
      providers: items.filter((item) => item.authorRole === 'provider').length,
      mine: items.filter((item) =>
        isFeedbackOwnedByRole(item, authorRole, authorName),
      ).length,
    }
  }, [authorName, authorRole, items, providerCourseReviews.length, roleKey])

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

  const handleUpdateStatus = (id: string, status: FeedbackStatus) => {
    const todayKey = toDateKey(new Date())
    updateAndPersist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status, reviewedAt: todayKey } : item,
      ),
    )
    toast.success(`Updated feedback status to ${status}.`)
  }

  const handleSaveAdminNote = (id: string, note: string) => {
    const todayKey = toDateKey(new Date())
    updateAndPersist((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              adminNote: note || undefined,
              reviewedAt: todayKey,
              status:
                item.status === 'Submitted' ? 'Under Review' : item.status,
            }
          : item,
      ),
    )
    toast.success(
      note ? 'Saved admin review note.' : 'Cleared admin review note.',
    )
  }

  const handleSaveProviderReply = (reviewId: string, replyText: string) => {
    setProviderReplies((prev) => {
      const next = { ...prev }
      if (replyText) {
        next[reviewId] = replyText
      } else {
        delete next[reviewId]
      }
      saveProviderReviewReplies(next)
      return next
    })
    toast.success(
      replyText ? 'Saved reply to course review.' : 'Removed reply.',
    )
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <FeedbackSummaryCards
        roleKey={roleKey}
        items={items}
        authorName={authorName}
        courseReviews={providerCourseReviews}
        totalProviderCourses={INITIAL_PROVIDER_COURSES.length}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            switchTab(resolveFeedbackTab(value, roleKey))
          }
        }}
        className="flex flex-col gap-4"
      >
        {roleKey === 'admin' ? (
          <FeedbackFeedSection
            roleKey={roleKey}
            items={items}
            activeTab={activeTab}
            activeRole={authorRole}
            authorName={authorName}
            onToggleUpvote={handleToggleUpvote}
            onDeleteItem={handleDeleteItem}
            onUpdateStatus={handleUpdateStatus}
            onSaveAdminNote={handleSaveAdminNote}
          />
        ) : roleKey === 'provider' ? (
          <>
            <TabsContent value="reviews">
              <ProviderCourseReviewsSection
                courses={INITIAL_PROVIDER_COURSES}
                reviews={providerCourseReviews}
                onSaveReply={handleSaveProviderReply}
              />
            </TabsContent>
            <TabsContent value="sent">
              <div className="grid grid-cols-1 items-start gap-4 @3xl/main:grid-cols-[340px_1fr]">
                <FeedbackComposerCard
                  activeRole={authorRole}
                  authorName={authorName}
                  roleLabel={roleLabel}
                  onSubmitFeedback={handleSubmitFeedback}
                />

                <FeedbackFeedSection
                  roleKey={roleKey}
                  items={items}
                  activeTab={activeTab}
                  activeRole={authorRole}
                  authorName={authorName}
                  ownOnly
                  onToggleUpvote={handleToggleUpvote}
                  onDeleteItem={handleDeleteItem}
                />
              </div>
            </TabsContent>
          </>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 @3xl/main:grid-cols-[340px_1fr]">
            <FeedbackComposerCard
              activeRole={authorRole}
              authorName={authorName}
              roleLabel={roleLabel}
              onSubmitFeedback={handleSubmitFeedback}
            />

            <FeedbackFeedSection
              roleKey={roleKey}
              items={items}
              activeTab={activeTab}
              activeRole={authorRole}
              authorName={authorName}
              onToggleUpvote={handleToggleUpvote}
              onDeleteItem={handleDeleteItem}
            />
          </div>
        )}
      </Tabs>
    </div>
  )
}
