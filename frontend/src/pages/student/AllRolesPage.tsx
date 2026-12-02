import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Tabs, TabsContent } from '@/components/ui/tabs'
import { INITIAL_COVERED_SKILLS } from '@/features/student/dashboard/student-dashboard-data'
import { computeSkillStats } from '@/features/student/dashboard/student-skill-utils'
import { AllRolesSection } from '@/features/student/roles/AllRolesSection'
import {
  RoleDetailDialog,
  type EvaluatedCatalogRole,
} from '@/features/student/roles/RoleDetailDialog'
import {
  CATALOG_CAREER_ROLES,
  type CatalogCareerRole,
} from '@/features/student/roles/student-roles-data'
import { useStudentGoalRoles } from '@/hooks/useStudentGoalRoles'
import { FAST_TRANSITION } from '@/lib/motion'

type AllRolesTab = 'all' | 'goals' | 'skills'

function resolveAllRolesTab(rawTab: string | null): AllRolesTab {
  if (rawTab === 'all' || rawTab === 'goals' || rawTab === 'skills') {
    return rawTab
  }
  return 'all'
}

export default function StudentAllRolesPage() {
  const [searchParams] = useSearchParams()
  const activeTab = resolveAllRolesTab(searchParams.get('tab'))

  const { selectedRoleIds, addGoalRole, removeGoalRole } =
    useStudentGoalRoles()
  const [inspectedRoleId, setInspectedRoleId] = useState<string | null>(null)

  const selectedRoleIdSet = useMemo(
    () => new Set(selectedRoleIds),
    [selectedRoleIds],
  )

  const coveredSkillKeys = useMemo(
    () =>
      new Set(INITIAL_COVERED_SKILLS.map((skill) => skill.trim().toLowerCase())),
    [],
  )

  const evaluatedRoles = useMemo<EvaluatedCatalogRole[]>(() => {
    const stats = computeSkillStats(CATALOG_CAREER_ROLES, INITIAL_COVERED_SKILLS)
    return stats.perRole.map((item) => ({
      role: item.role as CatalogCareerRole,
      complied: item.complied,
      left: item.left,
      percent: item.percent,
    }))
  }, [])

  const inspectedEntry = useMemo(
    () =>
      evaluatedRoles.find((entry) => entry.role.id === inspectedRoleId) ?? null,
    [evaluatedRoles, inspectedRoleId],
  )

  const handleToggleGoalRole = (role: CatalogCareerRole) => {
    if (selectedRoleIdSet.has(role.id)) {
      removeGoalRole(role.id)
      toast.success(`Removed "${role.title}" from your goal roles.`)
      return
    }
    addGoalRole(role.id)
    toast.success(`Added "${role.title}" to your goal roles.`)
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <Tabs value={activeTab} className="flex flex-col gap-4">
        <TabsContent value="all">
          <motion.div
            key="roles-all"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllRolesSection
              tab="all"
              evaluatedRoles={evaluatedRoles}
              coveredSkillKeys={coveredSkillKeys}
              selectedRoleIds={selectedRoleIdSet}
              onToggleGoalRole={handleToggleGoalRole}
              onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="goals">
          <motion.div
            key="roles-goals"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllRolesSection
              tab="goals"
              evaluatedRoles={evaluatedRoles}
              coveredSkillKeys={coveredSkillKeys}
              selectedRoleIds={selectedRoleIdSet}
              onToggleGoalRole={handleToggleGoalRole}
              onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="skills">
          <motion.div
            key="roles-skills"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AllRolesSection
              tab="skills"
              evaluatedRoles={evaluatedRoles}
              coveredSkillKeys={coveredSkillKeys}
              selectedRoleIds={selectedRoleIdSet}
              onToggleGoalRole={handleToggleGoalRole}
              onInspectRole={(entry) => setInspectedRoleId(entry.role.id)}
            />
          </motion.div>
        </TabsContent>
      </Tabs>

      <RoleDetailDialog
        entry={inspectedEntry}
        open={Boolean(inspectedEntry)}
        isGoalRole={
          inspectedEntry ? selectedRoleIdSet.has(inspectedEntry.role.id) : false
        }
        onOpenChange={(open) => {
          if (!open) setInspectedRoleId(null)
        }}
        onToggleGoalRole={handleToggleGoalRole}
      />
    </div>
  )
}
