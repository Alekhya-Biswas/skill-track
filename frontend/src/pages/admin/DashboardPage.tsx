import { useEffect, useState } from 'react'

import {
  ADMIN_STORE_UPDATED_EVENT,
  loadAdminProviders,
  loadAdminStudents,
  loadKickedProviders,
  loadKickedStudents,
  loadPendingProviders,
  type AdminProviderRecord,
} from '@/features/admin/admin-data'
import { AdminOverviewSections } from '@/features/admin/dashboard/AdminOverviewSections'
import { AdminSummaryCards } from '@/features/admin/dashboard/AdminSummaryCards'
import {
  loadFeedbackItems,
  type FeedbackEntry,
} from '@/features/feedback/feedback-data'
import type {
  AdminStudentDetail,
  KickedProviderRecord,
  KickedStudentRecord,
  PendingProvider,
} from '@/types/admin'

export default function AdminDashboardPage() {
  const [pendingProviders, setPendingProviders] =
    useState<PendingProvider[]>(loadPendingProviders)
  const [providers, setProviders] =
    useState<AdminProviderRecord[]>(loadAdminProviders)
  const [students, setStudents] =
    useState<AdminStudentDetail[]>(loadAdminStudents)
  const [kickedProviders, setKickedProviders] =
    useState<KickedProviderRecord[]>(loadKickedProviders)
  const [kickedStudents, setKickedStudents] =
    useState<KickedStudentRecord[]>(loadKickedStudents)
  const [feedbackItems] = useState<FeedbackEntry[]>(loadFeedbackItems)

  useEffect(() => {
    const syncStore = () => {
      setPendingProviders(loadPendingProviders())
      setProviders(loadAdminProviders())
      setStudents(loadAdminStudents())
      setKickedProviders(loadKickedProviders())
      setKickedStudents(loadKickedStudents())
    }
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <AdminSummaryCards
        pendingProviders={pendingProviders}
        providers={providers}
        students={students}
        kickedProviders={kickedProviders}
        kickedStudents={kickedStudents}
        feedbackItems={feedbackItems}
      />

      <AdminOverviewSections
        pendingProviders={pendingProviders}
        providers={providers}
        students={students}
        kickedProviders={kickedProviders}
        kickedStudents={kickedStudents}
        feedbackItems={feedbackItems}
      />
    </div>
  )
}
