import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Tabs, TabsContent } from '@/components/ui/tabs'
import { AllCoursesSection } from '@/features/student/courses/AllCoursesSection'
import { CourseDetailDialog } from '@/features/student/courses/CourseDetailDialog'
import { CourseProvidersSection } from '@/features/student/courses/CourseProvidersSection'
import { RecommendedCoursesSection } from '@/features/student/courses/RecommendedCoursesSection'
import {
  CATALOG_COURSES,
  CATALOG_PROVIDERS,
  type CatalogCourse,
} from '@/features/student/courses/student-courses-data'
import {
  AVAILABLE_CAREER_ROLES,
  INITIAL_COVERED_SKILLS,
  INITIAL_ENROLLMENTS,
} from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import { useStudentGoalRoles } from '@/hooks/useStudentGoalRoles'
import { FAST_TRANSITION } from '@/lib/motion'
import type { StudentEnrollment } from '@/types/student'

type CoursesTab = 'all' | 'recommended' | 'providers'

function resolveCoursesTab(rawTab: string | null): CoursesTab {
  if (
    rawTab === 'all' ||
    rawTab === 'recommended' ||
    rawTab === 'providers'
  ) {
    return rawTab
  }
  return 'all'
}

export default function StudentCoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = resolveCoursesTab(searchParams.get('tab'))

  const [courses, setCourses] = useState<CatalogCourse[]>(CATALOG_COURSES)
  const [enrollments, setEnrollments] =
    useState<StudentEnrollment[]>(INITIAL_ENROLLMENTS)
  const [selectedProviderId, setSelectedProviderId] = useState<string>('all')
  const [courseSearch, setCourseSearch] = useState<string>('')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [inspectedCourseId, setInspectedCourseId] = useState<string | null>(
    null,
  )

  const { selectedRoleIds } = useStudentGoalRoles()

  const selectedRoles = useMemo(
    () =>
      AVAILABLE_CAREER_ROLES.filter((role) =>
        selectedRoleIds.includes(role.id),
      ),
    [selectedRoleIds],
  )

  const uncoveredSkillKeys = useMemo(() => {
    const stats = computeSkillStats(selectedRoles, INITIAL_COVERED_SKILLS)
    const keys = new Set<string>()
    for (const roleStat of stats.perRole) {
      for (const skill of roleStat.left) {
        keys.add(skill.trim().toLowerCase())
      }
    }
    return keys
  }, [selectedRoles])

  const enrolledCourseIds = useMemo(() => {
    const ids = new Set<string>()
    const enrolledNames = new Set(
      enrollments.map((item) => item.courseName.trim().toLowerCase()),
    )
    for (const item of enrollments) {
      ids.add(item.courseId)
    }
    for (const course of courses) {
      if (enrolledNames.has(course.name.trim().toLowerCase())) {
        ids.add(course.id)
      }
    }
    return ids
  }, [courses, enrollments])

  const inspectedCourse = useMemo(
    () => courses.find((course) => course.id === inspectedCourseId) ?? null,
    [courses, inspectedCourseId],
  )

  const handleEnroll = (course: CatalogCourse) => {
    if (enrolledCourseIds.has(course.id)) {
      toast.info(`You are already enrolled in "${course.name}".`)
      return
    }

    const newEnrollment: StudentEnrollment = {
      id: `enr-${Date.now()}`,
      courseId: course.id,
      courseName: course.name,
      providerName: course.providerName,
      status: 'IN_PROGRESS',
      progressPercent: 0,
      lastWatchedVideoId: 'vid-01',
      lastWatchedVideoTitle: 'Lesson 1: Course Introduction',
      certificateId: null,
      certificateUrl: null,
      kickReason: null,
      rejoinRequested: false,
      providerUntrusted: false,
      trustAlertMessage: null,
      remedyEligible: false,
      remedyClaimedCourseName: null,
      isFreeReplacement: false,
    }

    setEnrollments((prev) => [newEnrollment, ...prev])
    setCourses((prev) =>
      prev.map((item) =>
        item.id === course.id
          ? { ...item, enrolledCount: item.enrolledCount + 1 }
          : item,
      ),
    )
    toast.success(`Enrolled in "${course.name}" by ${course.providerName}.`)
  }

  const handleSelectProvider = (providerId: string) => {
    setSelectedProviderId(providerId)
    if (providerId !== 'all') {
      setSearchParams({ tab: 'all' }, { replace: true })
    }
  }

  const handleToggleSkill = (skill: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.some(
        (item) => item.toLowerCase() === skill.toLowerCase(),
      )
      if (exists) {
        return prev.filter((item) => item.toLowerCase() !== skill.toLowerCase())
      }
      return [...prev, skill]
    })
  }

  const handleQuickFilterSkill = (skill: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.some(
        (item) => item.toLowerCase() === skill.toLowerCase(),
      )
      return exists ? prev : [...prev, skill]
    })
    setSearchParams({ tab: 'all' }, { replace: true })
    toast.info(`Filtered catalog by "${skill}".`)
  }

  const handleClearFilters = () => {
    setCourseSearch('')
    setSelectedProviderId('all')
    setSelectedSkills([])
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <Tabs value={activeTab} className="flex flex-col gap-4">
        <TabsContent value="providers">
          <motion.div
            key="courses-providers"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <CourseProvidersSection
              providers={CATALOG_PROVIDERS}
              courses={courses}
              selectedProviderId={selectedProviderId}
              onSelectProvider={handleSelectProvider}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="recommended">
          <motion.div
            key="courses-recommended"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <RecommendedCoursesSection
              courses={courses}
              selectedRoles={selectedRoles}
              coveredSkills={INITIAL_COVERED_SKILLS}
              enrolledCourseIds={enrolledCourseIds}
              onEnroll={handleEnroll}
              onInspectCourse={(course) => setInspectedCourseId(course.id)}
              onQuickFilterSkill={handleQuickFilterSkill}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="all">
          <motion.div
            key="courses-all"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllCoursesSection
              courses={courses}
              providers={CATALOG_PROVIDERS}
              enrolledCourseIds={enrolledCourseIds}
              uncoveredSkillKeys={uncoveredSkillKeys}
              courseSearch={courseSearch}
              onCourseSearchChange={setCourseSearch}
              selectedProviderId={selectedProviderId}
              onProviderChange={setSelectedProviderId}
              selectedSkills={selectedSkills}
              onToggleSkill={handleToggleSkill}
              onClearFilters={handleClearFilters}
              onEnroll={handleEnroll}
              onInspectCourse={(course) => setInspectedCourseId(course.id)}
            />
          </motion.div>
        </TabsContent>
      </Tabs>

      <CourseDetailDialog
        course={inspectedCourse}
        open={inspectedCourse !== null}
        isEnrolled={
          inspectedCourse ? enrolledCourseIds.has(inspectedCourse.id) : false
        }
        uncoveredSkillKeys={uncoveredSkillKeys}
        onOpenChange={(open) => {
          if (!open) setInspectedCourseId(null)
        }}
        onEnroll={handleEnroll}
      />
    </div>
  )
}
