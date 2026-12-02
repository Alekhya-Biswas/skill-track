import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import { ConsistencyChartCard } from '@/features/student/dashboard/ConsistencyChartCard'
import {
  buildInitialUpcomingItems,
  formatStudyDuration,
  type StudentUpcomingItem,
  type StudyConsistencyPoint,
} from '@/features/student/dashboard/student-dashboard-data'
import { UpcomingScheduleCard } from '@/features/student/dashboard/UpcomingScheduleCard'

interface StudyOverviewSectionProps {
  data: ReadonlyArray<StudyConsistencyPoint>
}

export function StudyOverviewSection({ data }: StudyOverviewSectionProps) {
  const [today] = useState(() => new Date())
  const [upcomingItems, setUpcomingItems] = useState<StudentUpcomingItem[]>(
    () => buildInitialUpcomingItems(today),
  )

  const summaryText = useMemo(() => {
    const activeDays = data.filter((point) => point.minutes > 0).length
    const totalMinutes = data.reduce((sum, point) => sum + point.minutes, 0)
    const pendingUpcoming = upcomingItems.filter((item) => !item.completed).length
    return `${activeDays}/${data.length} active days · ${formatStudyDuration(totalMinutes)} studied · ${pendingUpcoming} upcoming`
  }, [data, upcomingItems])

  const handleAddUpcomingItem = (nextItem: Omit<StudentUpcomingItem, 'id'>) => {
    const created: StudentUpcomingItem = {
      ...nextItem,
      id: `up-${Date.now()}`,
    }
    setUpcomingItems((prev) => [created, ...prev])
    toast.success(`Added "${created.title}" to upcoming schedule.`)
  }

  const handleToggleComplete = (id: string) => {
    setUpcomingItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    )
  }

  const handleRemoveItem = (id: string) => {
    setUpcomingItems((prev) => prev.filter((item) => item.id !== id))
    toast.success('Removed item from upcoming schedule.')
  }

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-student-consistency"
      title="Study Consistency & Upcoming"
      summary={summaryText}
      className="px-4 lg:px-6"
    >
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2">
        <ConsistencyChartCard data={data} embedded />
        <UpcomingScheduleCard
          items={upcomingItems}
          onAddItem={handleAddUpcomingItem}
          onToggleComplete={handleToggleComplete}
          onRemoveItem={handleRemoveItem}
        />
      </div>
    </CollapsibleSummarySection>
  )
}
