import { useMemo, useState } from 'react'

import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { ProviderAllRolesSection } from '@/features/provider/roles/ProviderAllRolesSection'
import { ProviderRoleDetailDialog } from '@/features/provider/roles/ProviderRoleDetailDialog'
import { ProviderRolesSummaryCards } from '@/features/provider/roles/ProviderRolesSummaryCards'
import { evaluateRolesForProvider } from '@/features/provider/roles/provider-roles-data'
import { CATALOG_CAREER_ROLES } from '@/features/student/roles/student-roles-data'

export default function ProviderAllRolesPage() {
  const evaluatedRoles = useMemo(
    () =>
      evaluateRolesForProvider(CATALOG_CAREER_ROLES, INITIAL_PROVIDER_COURSES),
    [],
  )
  const [inspectedRoleId, setInspectedRoleId] = useState<string | null>(null)

  const inspectedEntry = useMemo(
    () =>
      evaluatedRoles.find((entry) => entry.role.id === inspectedRoleId) ?? null,
    [evaluatedRoles, inspectedRoleId],
  )

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <ProviderRolesSummaryCards evaluatedRoles={evaluatedRoles} />

      <ProviderAllRolesSection
        evaluatedRoles={evaluatedRoles}
        onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
      />

      <ProviderRoleDetailDialog
        entry={inspectedEntry}
        open={inspectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setInspectedRoleId(null)
        }}
      />
    </div>
  )
}
