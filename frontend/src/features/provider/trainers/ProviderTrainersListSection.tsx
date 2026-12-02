import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiGraduationCapLine,
  RiGroupLine,
  RiMapPinLine,
  RiPencilLine,
  RiPhoneLine,
  RiSearchLine,
  RiStarFill,
  RiUserAddLine,
} from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useViewMode } from '@/hooks/useViewMode'
import { getInitials } from '@/lib/utils'
import type { ProviderCourse, Trainer } from '@/types/provider'

type TrainerSortOption = 'rating' | 'courses' | 'name'

const SORT_LABELS: Record<TrainerSortOption, string> = {
  rating: 'Highest Rated',
  courses: 'Most Courses Taught',
  name: 'Alphabetical (A-Z)',
}

interface ProviderTrainersListSectionProps {
  trainers: Trainer[]
  courses: ProviderCourse[]
  onInspectTrainer: (trainer: Trainer) => void
  onEditTrainer: (trainerId: string) => void
  onDeleteTrainer: (trainer: Trainer) => void
  onOpenAddTrainer: () => void
}

export function ProviderTrainersListSection({
  trainers,
  courses,
  onInspectTrainer,
  onEditTrainer,
  onDeleteTrainer,
  onOpenAddTrainer,
}: ProviderTrainersListSectionProps) {
  const [search, setSearch] = useState('')
  const [courseFilter, setCourseFilter] = useState<string>('ALL')
  const [sortBy, setSortBy] = useState<TrainerSortOption>('rating')
  const [viewMode, setViewMode] = useViewMode('provider-trainers-list', 'grid')

  const courseById = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  )

  const courseLabelMap = useMemo(() => {
    const map: Record<string, string> = { ALL: 'All assigned courses' }
    for (const course of courses) {
      map[course.id] = course.name
    }
    return map
  }, [courses])

  const filteredTrainers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return trainers
      .filter((trainer) => {
        if (
          courseFilter !== 'ALL' &&
          !trainer.courseIds.includes(courseFilter)
        ) {
          return false
        }
        if (!query) return true

        const assignedNames = trainer.courseIds
          .map((id) => courseById.get(id)?.name ?? '')
          .join(' ')

        const haystack = [
          trainer.id,
          trainer.name,
          trainer.qualifications,
          trainer.address.city,
          trainer.address.state,
          assignedNames,
        ]
          .join(' ')
          .toLowerCase()

        return haystack.includes(query)
      })
      .sort((a, b) => {
        if (sortBy === 'rating') {
          if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating
          return b.courseIds.length - a.courseIds.length
        }
        if (sortBy === 'courses') {
          if (b.courseIds.length !== a.courseIds.length) {
            return b.courseIds.length - a.courseIds.length
          }
          return b.avgRating - a.avgRating
        }
        return a.name.localeCompare(b.name)
      })
  }, [trainers, courseFilter, search, courseById, sortBy])

  const hasActiveFilters = search.trim().length > 0 || courseFilter !== 'ALL'

  const clearFilters = () => {
    setSearch('')
    setCourseFilter('ALL')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="flex items-center gap-2">
            <RiGroupLine className="size-4 text-primary" />
            All Trainers ({filteredTrainers.length})
          </CardTitle>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as TrainerSortOption)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Sort trainers"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as TrainerSortOption) ?? 'rating'] ??
                    SORT_LABELS.rating
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Trainers</SelectLabel>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="courses">Most Courses Taught</SelectItem>
                  <SelectItem value="name">Alphabetical (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch trainers layout"
            />

            <Button type="button" size="sm" onClick={onOpenAddTrainer}>
              <RiUserAddLine />
              Add Trainer
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by trainer name, ID, qualification, course, or city..."
              aria-label="Search trainers"
              className="pl-8 pr-8"
            />
            {search ? (
              <ActionTooltip label="Clear trainer search">
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <RiCloseLine className="size-3.5" />
                </button>
              </ActionTooltip>
            ) : null}
          </div>

          <div className="flex items-center gap-2 md:col-span-5">
            <Select
              value={courseFilter}
              onValueChange={(value) => {
                if (value) setCourseFilter(value)
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="Filter by assigned course"
              >
                <SelectValue>
                  {(value: string | null) =>
                    courseLabelMap[value ?? 'ALL'] ?? 'All assigned courses'
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Courses Teaching In</SelectLabel>
                  <SelectItem value="ALL">All assigned courses</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {hasActiveFilters ? (
              <ActionTooltip label="Clear active filters">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={clearFilters}
                >
                  Clear
                </Button>
              </ActionTooltip>
            ) : null}
          </div>
        </div>

        {filteredTrainers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No matching trainers</p>
            <p className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? 'Try clearing your search text or assigned course filter.'
                : 'Click Add Trainer to onboard your first instructor.'}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={clearFilters}
              >
                Reset Filters
              </Button>
            ) : (
              <Button type="button" size="xs" onClick={onOpenAddTrainer}>
                <RiUserAddLine />
                Add Trainer
              </Button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-3.5 md:grid-cols-2'
                : 'flex flex-col gap-3'
            }
          >
            <AnimatePresence mode="popLayout">
              {filteredTrainers.map((trainer) => {
                const assignedCourses = trainer.courseIds
                  .map((id) => courseById.get(id))
                  .filter((course): course is ProviderCourse => Boolean(course))

                const ratingBadge = (
                  <div
                    className="inline-flex w-fit shrink-0 items-center gap-1 rounded-md border bg-muted/40 px-2 py-1 text-xs font-semibold tabular-nums"
                    aria-label={`Average rating ${trainer.avgRating > 0 ? trainer.avgRating.toFixed(1) : 'unrated'}`}
                  >
                    <RiStarFill className="size-3.5 text-amber-500" />
                    <span>
                      {trainer.avgRating > 0
                        ? trainer.avgRating.toFixed(1)
                        : 'New'}
                    </span>
                  </div>
                )

                return (
                  <InteractiveCardFrame
                    key={trainer.id}
                    className={
                      viewMode === 'grid'
                        ? 'flex flex-col justify-between gap-3 rounded-lg border bg-card p-4'
                        : 'flex flex-col gap-3 rounded-lg border bg-card p-4 md:flex-row md:items-center md:justify-between'
                    }
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <Avatar className="size-10 shrink-0">
                            <AvatarFallback>
                              {getInitials(trainer.name, 'TR')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onInspectTrainer(trainer)}
                                className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                              >
                                {trainer.name}
                              </button>
                              <Badge
                                variant="outline"
                                className="font-mono text-[11px]"
                              >
                                {trainer.id}
                              </Badge>
                            </div>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                              <RiGraduationCapLine className="size-3.5 shrink-0 text-primary" />
                              <span className="line-clamp-1">
                                {trainer.qualifications}
                              </span>
                            </p>
                          </div>
                        </div>

                        {viewMode === 'grid' ? ratingBadge : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {assignedCourses.length > 0 ? (
                          assignedCourses.map((course) => (
                            <Badge
                              key={course.id}
                              variant="secondary"
                              className="text-[11px] font-normal"
                            >
                              {course.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No courses assigned yet
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      className={
                        viewMode === 'grid'
                          ? 'flex flex-wrap items-center justify-between gap-2 border-t pt-3'
                          : 'flex shrink-0 flex-col gap-2 border-t pt-3 md:items-end md:border-t-0 md:pt-0'
                      }
                    >
                      {viewMode === 'list' ? ratingBadge : null}

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <RiBookOpenLine className="size-3.5" />
                          {assignedCourses.length}{' '}
                          {assignedCourses.length === 1 ? 'course' : 'courses'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <RiMapPinLine className="size-3.5" />
                          {trainer.address.city}, {trainer.address.state}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <RiPhoneLine className="size-3.5" />
                          {trainer.primaryPhone}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <ActionTooltip label="Edit trainer details">
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="outline"
                            aria-label={`Edit ${trainer.name}`}
                            onClick={() => onEditTrainer(trainer.id)}
                          >
                            <RiPencilLine />
                          </Button>
                        </ActionTooltip>
                        <ActionTooltip label="Delete trainer">
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="outline"
                            className="border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            aria-label={`Delete ${trainer.name}`}
                            onClick={() => onDeleteTrainer(trainer)}
                          >
                            <RiDeleteBinLine />
                          </Button>
                        </ActionTooltip>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onInspectTrainer(trainer)}
                        >
                          View Trainer
                          <RiArrowRightLine />
                        </Button>
                      </div>
                    </div>
                  </InteractiveCardFrame>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
