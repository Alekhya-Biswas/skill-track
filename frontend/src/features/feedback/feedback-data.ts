import { INITIAL_STUDENT_PROFILE } from '@/features/student/profile/student-profile-data'
import type { DashboardRoleKey } from '@/routes/navigation'

export type FeedbackAuthorRole = 'student' | 'provider'

export type FeedbackTabValue = 'all' | 'students' | 'providers' | 'mine'

export type FeedbackCategory =
  | 'Platform & UI'
  | 'Courses & Content'
  | 'AI Assistant'
  | 'Support & Moderation'
  | 'Feature Request'
  | 'Bug Report'

export type FeedbackStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Planned'
  | 'Resolved'

export interface FeedbackEntry {
  id: string
  authorName: string
  authorRole: FeedbackAuthorRole
  category: FeedbackCategory
  targetContext: string
  rating: number
  subject: string
  message: string
  createdAt: string // YYYY-MM-DD
  status: FeedbackStatus
  upvotes: number
  upvotedByRoles: FeedbackAuthorRole[]
}

export const FEEDBACK_CATEGORIES: ReadonlyArray<FeedbackCategory> = [
  'Platform & UI',
  'Courses & Content',
  'AI Assistant',
  'Support & Moderation',
  'Feature Request',
  'Bug Report',
]

export const FEEDBACK_RATING_LABELS: Record<number, string> = {
  1: 'Needs Work',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
}

const FEEDBACK_STORAGE_KEY = 'skilltrack-shared-feedback-items-v1'

export function getActiveFeedbackAuthor(role: DashboardRoleKey): {
  authorRole: FeedbackAuthorRole
  authorName: string
  roleLabel: string
} {
  if (role === 'provider') {
    return {
      authorRole: 'provider',
      authorName: 'Apex Cloud Academy',
      roleLabel: 'Course Provider',
    }
  }
  return {
    authorRole: 'student',
    authorName: INITIAL_STUDENT_PROFILE.name,
    roleLabel: 'Student',
  }
}

export function isFeedbackOwnedByRole(
  item: FeedbackEntry,
  role: FeedbackAuthorRole,
  currentAuthorName: string,
): boolean {
  return item.authorRole === role && item.authorName === currentAuthorName
}

export const INITIAL_FEEDBACK_ITEMS: FeedbackEntry[] = [
  {
    id: 'fb-1',
    authorName: INITIAL_STUDENT_PROFILE.name,
    authorRole: 'student',
    category: 'AI Assistant',
    targetContext: 'Helper AI & ATS Score',
    rating: 5,
    subject: 'ATS score breakdown and missing skill pills save a lot of prep time',
    message:
      'Having the resume skill-gap check paired directly with course suggestions and ATS matching makes it much easier to pick what to study next.',
    createdAt: '2026-12-01',
    status: 'Resolved',
    upvotes: 14,
    upvotedByRoles: ['provider'],
  },
  {
    id: 'fb-2',
    authorName: 'Apex Cloud Academy',
    authorRole: 'provider',
    category: 'Courses & Content',
    targetContext: 'Provider Courses & Video Ordering',
    rating: 5,
    subject: 'Ordered MP4 modules and study PDF uploads work cleanly together',
    message:
      'Moving video lectures up or down inside the course inspector without re-uploading files keeps curriculum updates fast for our trainers.',
    createdAt: '2026-12-01',
    status: 'Under Review',
    upvotes: 11,
    upvotedByRoles: ['student'],
  },
  {
    id: 'fb-3',
    authorName: 'Riya Kulkarni',
    authorRole: 'student',
    category: 'Feature Request',
    targetContext: 'Student Dashboard & Upcoming',
    rating: 4,
    subject: 'Add email reminders before scheduled upcoming exams',
    message:
      'The Upcoming card on Dashboard and Study Calendar are super helpful. Receiving a reminder 24 hours before an exam deadline would make it even better.',
    createdAt: '2026-11-30',
    status: 'Planned',
    upvotes: 19,
    upvotedByRoles: ['student', 'provider'],
  },
  {
    id: 'fb-4',
    authorName: 'CraftCode Labs',
    authorRole: 'provider',
    category: 'Platform & UI',
    targetContext: 'Schedule & Alerts Sidebar',
    rating: 4,
    subject: 'Show cohort completion trends right inside provider notifications',
    message:
      'We love having the monthly schedule calendar and urgent kick/certificate alerts on the right rail. A weekly cohort summary alert would help faculty plan live labs.',
    createdAt: '2026-11-28',
    status: 'Planned',
    upvotes: 9,
    upvotedByRoles: [],
  },
  {
    id: 'fb-5',
    authorName: 'Sneha Iyer',
    authorRole: 'student',
    category: 'Support & Moderation',
    targetContext: 'Course Replacement & Coupons',
    rating: 5,
    subject: 'Untrusted provider remedy replacement enrollment felt seamless',
    message:
      'When my previous provider lost verification, claiming a free alternative course plus the 95% certification coupon kept my learning progress on track.',
    createdAt: '2026-11-25',
    status: 'Resolved',
    upvotes: 16,
    upvotedByRoles: ['student'],
  },
]

export function loadFeedbackItems(): FeedbackEntry[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY)
    if (!raw) return INITIAL_FEEDBACK_ITEMS
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_FEEDBACK_ITEMS
    }
    return parsed as FeedbackEntry[]
  } catch {
    return INITIAL_FEEDBACK_ITEMS
  }
}

export function saveFeedbackItems(items: FeedbackEntry[]): void {
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage access errors
  }
}
