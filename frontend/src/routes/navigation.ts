import { ROUTES } from '@/routes/paths'

export type DashboardRoleKey = 'student' | 'provider' | 'admin'

export type NavIconName =
  | 'dashboard'
  | 'courses'
  | 'helperAi'
  | 'roles'
  | 'profile'
  | 'trainers'
  | 'feedback'
  | 'pendingReview'
  | 'kicked'
  | 'students'
  | 'courseProviders'

export interface RoleNavSubItem {
  title: string
  url: string
}

export interface RoleNavItem {
  title: string
  url: string
  icon: NavIconName
  subItems?: RoleNavSubItem[]
}

export const ROLE_META: Record<
  DashboardRoleKey,
  { label: string; defaultRoute: string }
> = {
  student: {
    label: 'Student',
    defaultRoute: ROUTES.student.dashboard,
  },
  provider: {
    label: 'Course Provider',
    defaultRoute: ROUTES.provider.dashboard,
  },
  admin: {
    label: 'Admin',
    defaultRoute: ROUTES.admin.pendingReview,
  },
}

export const ROLE_NAV_ITEMS: Record<DashboardRoleKey, RoleNavItem[]> = {
  student: [
    {
      title: 'Dashboard',
      url: ROUTES.student.dashboard,
      icon: 'dashboard',
      subItems: [
        {
          title: 'Enrolled Courses',
          url: `${ROUTES.student.dashboard}?tab=enrolled`,
        },
        { title: 'Skills', url: `${ROUTES.student.dashboard}?tab=skills` },
        { title: 'Roles', url: `${ROUTES.student.dashboard}?tab=roles` },
        {
          title: 'Certificates',
          url: `${ROUTES.student.dashboard}?tab=certificates`,
        },
        { title: 'Projects', url: `${ROUTES.student.dashboard}?tab=projects` },
        { title: 'Resumes', url: `${ROUTES.student.dashboard}?tab=resumes` },
      ],
    },
    {
      title: 'All Roles',
      url: ROUTES.student.allRoles,
      icon: 'roles',
      subItems: [
        { title: 'Browse Roles', url: `${ROUTES.student.allRoles}?tab=all` },
        { title: 'Goal Roles', url: `${ROUTES.student.allRoles}?tab=goals` },
        {
          title: 'Skills Matrix',
          url: `${ROUTES.student.allRoles}?tab=skills`,
        },
      ],
    },
    {
      title: 'Courses',
      url: ROUTES.student.courses,
      icon: 'courses',
      subItems: [
        { title: 'All Courses', url: `${ROUTES.student.courses}?tab=all` },
        {
          title: 'Recommendations',
          url: `${ROUTES.student.courses}?tab=recommended`,
        },
        {
          title: 'Course Providers',
          url: `${ROUTES.student.courses}?tab=providers`,
        },
      ],
    },
    {
      title: 'Helper AI',
      url: ROUTES.student.helperAi,
      icon: 'helperAi',
      subItems: [
        {
          title: 'AI Chat',
          url: `${ROUTES.student.helperAi}?tab=chat`,
        },
        {
          title: 'Skill-Gap Check',
          url: `${ROUTES.student.helperAi}?tab=gap-check`,
        },
        {
          title: 'Course Suggestions',
          url: `${ROUTES.student.helperAi}?tab=suggestions`,
        },
        {
          title: 'ATS Score',
          url: `${ROUTES.student.helperAi}?tab=ats-score`,
        },
      ],
    },
    {
      title: 'Feedback',
      url: ROUTES.student.feedback,
      icon: 'feedback',
    },
  ],
  provider: [
    { title: 'Dashboard', url: ROUTES.provider.dashboard, icon: 'dashboard' },
    { title: 'Courses', url: ROUTES.provider.courses, icon: 'courses' },
    { title: 'Trainers', url: ROUTES.provider.trainers, icon: 'trainers' },
    { title: 'All Roles', url: ROUTES.provider.allRoles, icon: 'roles' },
    { title: 'Feedback', url: ROUTES.provider.feedback, icon: 'feedback' },
  ],
  admin: [
    {
      title: 'Pending Review',
      url: ROUTES.admin.pendingReview,
      icon: 'pendingReview',
    },
    {
      title: 'Course Providers',
      url: ROUTES.admin.courseProviders,
      icon: 'courseProviders',
    },
    { title: 'Students', url: ROUTES.admin.students, icon: 'students' },
    { title: 'Kicked', url: ROUTES.admin.kicked, icon: 'kicked' },
  ],
}

const EXTRA_PAGE_TITLES: Record<string, string> = {
  [ROUTES.student.profile]: 'Profile',
  [ROUTES.provider.profile]: 'Profile',
}

export function getRoleFromPathname(pathname: string): DashboardRoleKey {
  if (pathname.startsWith('/provider')) return 'provider'
  if (pathname.startsWith('/admin')) return 'admin'
  return 'student'
}

export function getPageTitleFromPathname(pathname: string): string {
  const role = getRoleFromPathname(pathname)
  const match = ROLE_NAV_ITEMS[role].find((item) => item.url === pathname)
  return match?.title ?? EXTRA_PAGE_TITLES[pathname] ?? ROLE_META[role].label
}
