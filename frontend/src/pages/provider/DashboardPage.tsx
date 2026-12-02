import { useMemo } from 'react'

import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { ProviderDashboardSummaryCards } from '@/features/provider/dashboard/ProviderDashboardSummaryCards'
import { ProviderOverviewSections } from '@/features/provider/dashboard/ProviderOverviewSections'
import { evaluateRolesForProvider } from '@/features/provider/roles/provider-roles-data'
import { INITIAL_PROVIDER_TRAINERS } from '@/features/provider/trainers/provider-trainers-data'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'

export default function ProviderDashboardPage() {
  const evaluatedRoles = useMemo(
    () =>
      evaluateRolesForProvider(CATALOG_CAREER_ROLES, INITIAL_PROVIDER_COURSES),
    [],
  )

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <ProviderDashboardSummaryCards
        courses={INITIAL_PROVIDER_COURSES}
        trainers={INITIAL_PROVIDER_TRAINERS}
        evaluatedRoles={evaluatedRoles}
      />

      <ProviderOverviewSections
        courses={INITIAL_PROVIDER_COURSES}
        trainers={INITIAL_PROVIDER_TRAINERS}
        evaluatedRoles={evaluatedRoles}
      />
    </div>
  )
}
