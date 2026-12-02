import { addDaysToDateKey, type CalendarEvent } from '@/lib/calendar'
import { CATALOG_COURSES } from '@/features/student/courses/student-courses-data'
import {
  AVAILABLE_CAREER_ROLES,
  INITIAL_CERTIFICATES,
  INITIAL_COVERED_SKILLS,
  INITIAL_ENROLLMENTS,
  INITIAL_PROJECTS,
  INITIAL_RESUMES,
  INITIAL_SELECTED_ROLE_IDS,
} from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import type { DashboardRoleKey } from '@/routes/navigation'
import { ROUTES } from '@/routes/paths'

export interface AiQuickAction {
  label: string
  route: string
}

export interface AiMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  highlights?: string[]
  actions?: AiQuickAction[]
}

export interface AiSuggestedPrompt {
  id: string
  label: string
  prompt: string
}

export interface AiChatThread {
  id: string
  title: string
  updatedAtLabel: string
  messages: AiMessage[]
}

export function deriveThreadTitle(prompt: string): string {
  const cleaned = prompt.trim().replace(/\s+/g, ' ')
  if (!cleaned) return 'New Chat'
  return cleaned.length > 36 ? `${cleaned.slice(0, 36).trim()}...` : cleaned
}

export function getSuggestedPromptsForContext(
  role: DashboardRoleKey,
  pageTitle: string,
): AiSuggestedPrompt[] {
  if (role === 'student') {
    const prompts: AiSuggestedPrompt[] = [
      {
        id: 'student-gaps',
        label: 'Analyze my uncovered role skills',
        prompt: 'What skills am I missing for my selected career roles?',
      },
      {
        id: 'student-next-course',
        label: 'Recommend my next course',
        prompt: 'Which course should I enroll in next to close my skill gaps?',
      },
      {
        id: 'student-portfolio',
        label: 'Review resumes & certificates',
        prompt: 'Summarize my current resumes, projects, and certificates.',
      },
    ]

    if (pageTitle === 'Profile') {
      prompts.push({
        id: 'student-profile',
        label: 'Check profile completeness',
        prompt: 'What profile fields matter before applying or enrolling?',
      })
    } else if (pageTitle === 'Helper AI') {
      prompts.push({
        id: 'student-ats',
        label: 'Check resume ATS score',
        prompt: 'How can I improve my resume ATS score?',
      })
    } else {
      prompts.push({
        id: 'student-remedy',
        label: 'Explain kicked provider remedy',
        prompt: 'How do the free replacement course and 95% coupon work?',
      })
    }
    return prompts
  }

  if (role === 'provider') {
    return [
      {
        id: 'provider-launch',
        label: 'Pre-publish course checklist',
        prompt: 'What should be ready before publishing a new course?',
      },
      {
        id: 'provider-kicks',
        label: 'Handle student kick appeals',
        prompt: 'Best practices for kick reasons and student rejoin requests.',
      },
      {
        id: 'provider-trainers',
        label: 'Onboard & assign trainers',
        prompt: 'What information is required when adding a trainer?',
      },
    ]
  }

  return [
    {
      id: 'admin-pending',
      label: 'Pending provider audit checks',
      prompt: 'What should I verify before approving a pending provider?',
    },
    {
      id: 'admin-untrusted',
      label: 'Untrusted provider impact',
      prompt: 'What happens to student enrollments when a provider is kicked?',
    },
    {
      id: 'admin-restore',
      label: 'Account restoration criteria',
      prompt: 'When should a kicked provider or student be restored?',
    },
  ]
}

function getStudentSkillContext() {
  const selectedRoles = AVAILABLE_CAREER_ROLES.filter((role) =>
    INITIAL_SELECTED_ROLE_IDS.includes(role.id),
  )
  const stats = computeSkillStats(selectedRoles, INITIAL_COVERED_SKILLS)
  const uncoveredSet = new Set<string>()
  for (const roleStat of stats.perRole) {
    for (const skill of roleStat.left) {
      uncoveredSet.add(skill)
    }
  }
  const uncoveredSkills = [...uncoveredSet]

  const enrolledCourseNames = new Set(
    INITIAL_ENROLLMENTS.map((e) => e.courseName.trim().toLowerCase()),
  )
  const missingKeys = new Set(uncoveredSkills.map((s) => s.toLowerCase()))

  const topRecommendedCourses = CATALOG_COURSES.filter(
    (course) => !enrolledCourseNames.has(course.name.trim().toLowerCase()),
  )
    .map((course) => ({
      course,
      matched: course.skills.filter((s) => missingKeys.has(s.toLowerCase())),
    }))
    .filter((entry) => entry.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, 3)

  return { selectedRoles, stats, uncoveredSkills, topRecommendedCourses }
}

export function generateAssistantReply(
  prompt: string,
  role: DashboardRoleKey,
  pageTitle: string,
): Pick<AiMessage, 'content' | 'highlights' | 'actions'> {
  const query = prompt.trim().toLowerCase()

  if (role === 'student') {
    const { selectedRoles, stats, uncoveredSkills, topRecommendedCourses } =
      getStudentSkillContext()

    if (
      query.includes('skill') ||
      query.includes('gap') ||
      query.includes('missing')
    ) {
      return {
        content: `You have covered ${stats.coveredUnique} of ${stats.totalUnique} unique skills (${stats.scorePercent}%) across ${selectedRoles.length} goal roles.\n\nFocus next on closing these remaining skills to strengthen readiness for your selected tracks.`,
        highlights: uncoveredSkills,
        actions: [
          {
            label: 'Browse Recommended Courses',
            route: `${ROUTES.student.courses}?tab=recommended`,
          },
          { label: 'View All Career Roles', route: ROUTES.student.allRoles },
        ],
      }
    }

    if (
      query.includes('course') ||
      query.includes('recommend') ||
      query.includes('enroll') ||
      query.includes('learn')
    ) {
      const picksText = topRecommendedCourses
        .map(
          (item, index) =>
            `${index + 1}. ${item.course.name} (${item.course.providerName}): covers ${item.matched.join(', ')}`,
        )
        .join('\n')

      return {
        content: `Based on your remaining role skills (${uncoveredSkills.join(', ')}), here are your matching courses:\n\n${picksText}`,
        highlights: topRecommendedCourses.flatMap((p) => p.matched),
        actions: [
          {
            label: 'Open Courses Catalog',
            route: `${ROUTES.student.courses}?tab=all`,
          },
          {
            label: 'Review Skills Dashboard',
            route: `${ROUTES.student.dashboard}?tab=skills`,
          },
        ],
      }
    }

    if (
      query.includes('ats') ||
      query.includes('score') ||
      query.includes('job description')
    ) {
      return {
        content:
          'Open the ATS Score tab in Helper AI to score your resume out of 100 against any target role or job description.\n\nIt inspects job keyword coverage (40 pts), contact and heading structure (25 pts), quantified impact and action verbs (20 pts), and bullet readability (15 pts).',
        highlights: [
          'Keyword Match (40 pts)',
          'Structure & Contact (25 pts)',
          'Impact & Action Verbs (20 pts)',
          'Formatting & Length (15 pts)',
        ],
        actions: [
          {
            label: 'Open ATS Score Checker',
            route: `${ROUTES.student.helperAi}?tab=ats-score`,
          },
          {
            label: 'Check Skill Gaps',
            route: `${ROUTES.student.helperAi}?tab=gap-check`,
          },
        ],
      }
    }

    if (
      query.includes('resume') ||
      query.includes('portfolio') ||
      query.includes('project') ||
      query.includes('certificate')
    ) {
      return {
        content: `Your workspace currently lists ${INITIAL_RESUMES.length} resumes, ${INITIAL_PROJECTS.length} GitHub projects, and ${INITIAL_CERTIFICATES.length} certificates.\n\nYou can also run an ATS Score check or scan skill gaps in Helper AI using any uploaded resume or pasted text.`,
        highlights: [
          `${INITIAL_RESUMES.length} Resumes`,
          `${INITIAL_PROJECTS.length} Projects`,
          `${INITIAL_CERTIFICATES.length} Certificates`,
        ],
        actions: [
          {
            label: 'Open ATS Score Checker',
            route: `${ROUTES.student.helperAi}?tab=ats-score`,
          },
          { label: 'Open Full Helper AI', route: ROUTES.student.helperAi },
        ],
      }
    }

    if (
      query.includes('profile') ||
      query.includes('address') ||
      query.includes('phone')
    ) {
      return {
        content:
          'Verify your full name, date of birth, latest qualification, primary phone, employment status, and 6-digit pincode under the categorized Profile tabs.\n\nOptional fields such as secondary phone and employer can be left blank and normalize to null when saved.',
        actions: [
          {
            label: 'Personal & Qualification',
            route: `${ROUTES.student.profile}?tab=personal`,
          },
          {
            label: 'Residential Address',
            route: `${ROUTES.student.profile}?tab=address`,
          },
        ],
      }
    }

    if (
      query.includes('remedy') ||
      query.includes('coupon') ||
      query.includes('kicked') ||
      query.includes('untrusted')
    ) {
      return {
        content:
          'When an enrolled course provider is marked untrusted by an Admin, your existing earned certificates remain valid. You receive a free replacement enrollment offer with an approved provider plus a 95% off certification coupon in your Dashboard.',
        highlights: ['Free Replacement', '95% Certification Coupon', 'Certificates Safe'],
        actions: [
          {
            label: 'Check Enrolled Courses',
            route: `${ROUTES.student.dashboard}?tab=enrolled`,
          },
        ],
      }
    }

    return {
      content: `Active view: Student, ${pageTitle}. Your role skill coverage is ${stats.scorePercent}% (${stats.coveredUnique}/${stats.totalUnique} skills), with ${uncoveredSkills.length} gaps remaining.\n\nAsk about missing role skills, course suggestions, resume checks, or your profile setup.`,
      highlights: uncoveredSkills.slice(0, 4),
      actions: [
        { label: 'Go to Courses', route: ROUTES.student.courses },
        { label: 'Go to Dashboard', route: ROUTES.student.dashboard },
      ],
    }
  }

  if (role === 'provider') {
    if (
      query.includes('role') ||
      query.includes('lpa') ||
      query.includes('pay') ||
      query.includes('experience')
    ) {
      return {
        content:
          'Browse All Roles in the Provider menu to inspect available career roles, filter by pay (LPA) and experience needed, and spot which required skills your active courses already cover versus market gaps to target next.',
        highlights: ['Pay (LPA) Filter', 'Experience Filter', 'Catalog Coverage'],
        actions: [
          { label: 'Explore All Roles', route: ROUTES.provider.allRoles },
          { label: 'Add New Course', route: `${ROUTES.provider.courses}?create=1` },
        ],
      }
    }

    if (
      query.includes('trainer') ||
      query.includes('instructor') ||
      query.includes('faculty')
    ) {
      return {
        content:
          'Add instructors from the Trainers directory with their full name, qualifications, primary phone, optional secondary phone, full address (including 6-digit pincode), and course assignments. You can update trainer details, reassign courses, or remove instructors anytime.',
        highlights: ['Qualifications', 'Phones & Address', 'Course Assignment'],
        actions: [
          { label: 'Add Trainer', route: `${ROUTES.provider.trainers}?create=1` },
          { label: 'View Trainers', route: ROUTES.provider.trainers },
        ],
      }
    }

    if (query.includes('publish') || query.includes('add') || query.includes('ready')) {
      return {
        content:
          'Click the Add Course button on the Courses page to open the creation form. Include basic info (name, description, level, covered skills, duration in days), one certificate PDF, all required study material PDFs, and optional MP4 videos strictly under 200 MB each in playback order.',
        highlights: ['Certificate PDF', 'Study Material PDFs', 'Ordered MP4 < 200 MB'],
        actions: [
          { label: 'Add New Course', route: `${ROUTES.provider.courses}?create=1` },
          { label: 'View All Courses', route: ROUTES.provider.courses },
        ],
      }
    }

    if (query.includes('kick') || query.includes('appeal') || query.includes('student')) {
      return {
        content:
          'Open any course under Courses to inspect enlisted students, read their comments, and review full student profiles. Clicking Kick beside a student opens the reason window where entering a clear audit reason enables the Kick confirmation action.',
        highlights: ['Enlisted Students', 'Student Profile', 'Reason Required'],
        actions: [
          { label: 'Inspect Courses', route: ROUTES.provider.courses },
        ],
      }
    }

    return {
      content: `Provider Assistant (currently on ${pageTitle}): Keep course modules concise with clear MP4 lessons under 200 MB, attach PDF reference guides, map each course cleanly to target career role skills, and log clear reasons before kicking any student.`,
      highlights: ['MP4 < 200 MB', 'PDF Materials', 'Role Skill Tagging'],
      actions: [
        { label: 'Provider Dashboard', route: ROUTES.provider.dashboard },
        { label: 'Manage Courses', route: ROUTES.provider.courses },
        { label: 'View Trainers', route: ROUTES.provider.trainers },
        { label: 'All Career Roles', route: ROUTES.provider.allRoles },
      ],
    }
  }

  return {
    content: `Admin Moderation Assistant (currently on ${pageTitle}): Before approving pending providers, verify organization type (PRIVATE or GOVERNMENT), verified contact phone numbers, official website URL, and complete address. Always record a clear audit reason on rejections or platform kicks.`,
    highlights: ['Audit Reason Required', 'Student Remedy Protection'],
    actions: [
      { label: 'Pending Review Queue', route: ROUTES.admin.pendingReview },
      { label: 'Kicked Accounts', route: ROUTES.admin.kicked },
    ],
  }
}

export function buildStudentScheduleEvents(
  referenceDate: Date = new Date(),
): CalendarEvent[] {
  return [
    {
      id: 'stu-evt-react-lesson',
      dateKey: addDaysToDateKey(referenceDate, 0),
      title: 'React 19 & shadcn/ui: Lesson 9',
      timeLabel: '64% complete',
      category: 'Course',
      route: `${ROUTES.student.dashboard}?tab=enrolled`,
    },
    {
      id: 'stu-evt-remedy-claim',
      dateKey: addDaysToDateKey(referenceDate, 0),
      title: 'Claim Free Replacement & 95% Coupon',
      timeLabel: 'Action ready',
      category: 'Remedy',
      route: `${ROUTES.student.dashboard}?tab=enrolled`,
    },
    {
      id: 'stu-evt-ats-check',
      dateKey: addDaysToDateKey(referenceDate, 2),
      title: 'Run Resume ATS Score Scan',
      timeLabel: '07:00 PM',
      category: 'Helper AI',
      route: `${ROUTES.student.helperAi}?tab=ats-score`,
    },
    {
      id: 'stu-evt-skill-gap',
      dateKey: addDaysToDateKey(referenceDate, 4),
      title: 'Close CI/CD & Kubernetes Skill Gaps',
      timeLabel: 'Goal track',
      category: 'Recommendation',
      route: `${ROUTES.student.courses}?tab=recommended`,
    },
    {
      id: 'stu-evt-role-check',
      dateKey: addDaysToDateKey(referenceDate, 8),
      title: 'Weekly Study & Goal Role Check',
      timeLabel: '06:30 PM',
      category: 'Roles',
      route: `${ROUTES.student.allRoles}?tab=goals`,
    },
  ]
}

export function buildInitialAiThreads(): AiChatThread[] {
  const gapPrompt = 'What skills am I missing for my selected career roles?'
  const gapReply = generateAssistantReply(gapPrompt, 'student', 'Dashboard')

  const atsPrompt = 'How can I improve my resume ATS score?'
  const atsReply = generateAssistantReply(atsPrompt, 'student', 'Helper AI')

  return [
    {
      id: 'thread-new',
      title: 'New Chat',
      updatedAtLabel: 'Now',
      messages: [],
    },
    {
      id: 'thread-skill-gaps',
      title: 'Missing skills for goal roles',
      updatedAtLabel: 'Today',
      messages: [
        {
          id: 'seed-gap-user',
          role: 'user',
          content: gapPrompt,
          createdAt: '08:15 PM',
        },
        {
          id: 'seed-gap-ai',
          role: 'assistant',
          createdAt: '08:15 PM',
          ...gapReply,
        },
      ],
    },
    {
      id: 'thread-ats-score',
      title: 'Improve resume ATS score',
      updatedAtLabel: 'Yesterday',
      messages: [
        {
          id: 'seed-ats-user',
          role: 'user',
          content: atsPrompt,
          createdAt: '06:40 PM',
        },
        {
          id: 'seed-ats-ai',
          role: 'assistant',
          createdAt: '06:40 PM',
          ...atsReply,
        },
      ],
    },
  ]
}
