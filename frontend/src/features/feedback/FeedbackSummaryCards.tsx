import {
  RiBuildingLine,
  RiCheckLine,
  RiFeedbackLine,
  RiGraduationCapLine,
  RiStarFill,
} from '@remixicon/react'

import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/shared/MotionPrimitives'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  isFeedbackOwnedByRole,
  type FeedbackAuthorRole,
  type FeedbackEntry,
} from '@/features/feedback/feedback-data'

interface FeedbackSummaryCardsProps {
  items: FeedbackEntry[]
  activeRole: FeedbackAuthorRole
  authorName: string
}

export function FeedbackSummaryCards({
  items,
  activeRole,
  authorName,
}: FeedbackSummaryCardsProps) {
  const studentCount = items.filter((i) => i.authorRole === 'student').length
  const providerCount = items.filter((i) => i.authorRole === 'provider').length
  const avgRating =
    items.length > 0
      ? items.reduce((sum, i) => sum + i.rating, 0) / items.length
      : 0
  const plannedOrResolvedCount = items.filter(
    (i) => i.status === 'Planned' || i.status === 'Resolved',
  ).length
  const myCount = items.filter((i) =>
    isFeedbackOwnedByRole(i, activeRole, authorName),
  ).length

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-common-feedback"
      title="Feedback Summary"
      summary={`${items.length} entries · ${avgRating.toFixed(1)} avg rating · ${plannedOrResolvedCount} planned/resolved · ${myCount} yours`}
    >
      <StaggerGroup className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 [&_[data-slot=card]]:bg-linear-to-t [&_[data-slot=card]]:from-primary/5 [&_[data-slot=card]]:to-card [&_[data-slot=card]]:shadow-xs dark:[&_[data-slot=card]]:bg-card">
        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Total Feedback
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {items.length}
              </CardTitle>
              <CardAction>
                <RiFeedbackLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                {studentCount} from students · {providerCount} from providers
              </div>
              <div className="text-muted-foreground">
                Shared across both workspaces
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Average Rating
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {avgRating.toFixed(1)}/5
              </CardTitle>
              <CardAction>
                <RiStarFill className="size-4 text-amber-500" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Combined platform satisfaction
              </div>
              <div className="text-muted-foreground">
                Based on {items.length} submitted reviews
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Planned &amp; Resolved
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {plannedOrResolvedCount}
              </CardTitle>
              <CardAction>
                <RiCheckLine className="size-4 text-primary" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Active items tracked in roadmap
              </div>
              <div className="text-muted-foreground">
                Includes under-review triage updates
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card className="@container/card h-full">
            <CardHeader>
              <CardDescription className="line-clamp-1">
                Your Submissions
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {myCount}
              </CardTitle>
              <CardAction>
                {activeRole === 'provider' ? (
                  <RiBuildingLine className="size-4 text-muted-foreground" />
                ) : (
                  <RiGraduationCapLine className="size-4 text-muted-foreground" />
                )}
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 font-medium">
                Submitted as {authorName}
              </div>
              <div className="text-muted-foreground">
                Visible to both role portals
              </div>
            </CardFooter>
          </Card>
        </StaggerItem>
      </StaggerGroup>
    </CollapsibleSummarySection>
  )
}
