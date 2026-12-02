import { useMemo, useState } from 'react'
import { RiArrowLeftLine } from '@remixicon/react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { INITIAL_PROVIDER_COURSES } from '@/features/provider/courses/provider-courses-data'
import { ProviderTrainersListSection } from '@/features/provider/trainers/ProviderTrainersListSection'
import { ProviderTrainersSummaryCards } from '@/features/provider/trainers/ProviderTrainersSummaryCards'
import {
  DeleteTrainerDialog,
  TrainerDetailDialog,
} from '@/features/provider/trainers/TrainerDialogs'
import { TrainerFormView } from '@/features/provider/trainers/TrainerFormView'
import {
  INITIAL_PROVIDER_TRAINERS,
  generateTrainerId,
} from '@/features/provider/trainers/provider-trainers-data'
import { FAST_TRANSITION } from '@/lib/motion'
import type { Trainer } from '@/types/provider'

export default function ProviderTrainersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const isCreating = searchParams.get('create') === '1'
  const editTrainerId = searchParams.get('edit')

  const [trainers, setTrainers] = useState<Trainer[]>(INITIAL_PROVIDER_TRAINERS)
  const [inspectedTrainer, setInspectedTrainer] = useState<Trainer | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Trainer | null>(null)

  const editingTrainer = useMemo(
    () => trainers.find((trainer) => trainer.id === editTrainerId) ?? null,
    [trainers, editTrainerId],
  )

  const showDirectory = () => {
    setSearchParams({}, { replace: true })
  }

  const showCreateTrainer = () => {
    setSearchParams({ create: '1' }, { replace: true })
  }

  const showEditTrainer = (trainerId: string) => {
    setSearchParams({ edit: trainerId }, { replace: true })
  }

  const handleSaveTrainer = (
    payload: Omit<Trainer, 'id' | 'avgRating'>,
    existingId: string | null,
  ) => {
    if (existingId) {
      setTrainers((prev) =>
        prev.map((trainer) =>
          trainer.id === existingId ? { ...trainer, ...payload } : trainer,
        ),
      )
      toast.success(`Updated trainer "${payload.name}" (${existingId}).`)
      showDirectory()
      return
    }

    const newTrainer: Trainer = {
      id: generateTrainerId(trainers),
      avgRating: 0,
      ...payload,
    }
    setTrainers((prev) => [newTrainer, ...prev])
    toast.success(`Added trainer "${newTrainer.name}" (${newTrainer.id}).`)
    showDirectory()
  }

  const handleDeleteTrainer = (trainerId: string) => {
    const target = trainers.find((trainer) => trainer.id === trainerId)
    setTrainers((prev) => prev.filter((trainer) => trainer.id !== trainerId))
    if (inspectedTrainer?.id === trainerId) {
      setInspectedTrainer(null)
    }
    toast.success(`Deleted trainer "${target?.name ?? trainerId}".`)
  }

  const isFormActive = isCreating || editingTrainer !== null

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      {isFormActive ? (
        <motion.div
          key={`trainer-form-${editingTrainer?.id ?? 'create'}`}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={FAST_TRANSITION}
          className="flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={showDirectory}
            >
              <RiArrowLeftLine />
              Back to All Trainers
            </Button>
          </div>
          <TrainerFormView
            key={editingTrainer?.id ?? 'create'}
            initialTrainer={editingTrainer}
            courses={INITIAL_PROVIDER_COURSES}
            onSave={handleSaveTrainer}
            onCancel={showDirectory}
          />
        </motion.div>
      ) : (
        <motion.div
          key="provider-trainers-list"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={FAST_TRANSITION}
          className="flex flex-col gap-4 md:gap-6"
        >
          <ProviderTrainersSummaryCards
            trainers={trainers}
            courses={INITIAL_PROVIDER_COURSES}
          />
          <ProviderTrainersListSection
            trainers={trainers}
            courses={INITIAL_PROVIDER_COURSES}
            onInspectTrainer={setInspectedTrainer}
            onEditTrainer={showEditTrainer}
            onDeleteTrainer={setDeleteTarget}
            onOpenAddTrainer={showCreateTrainer}
          />
        </motion.div>
      )}

      <TrainerDetailDialog
        trainer={inspectedTrainer}
        courses={INITIAL_PROVIDER_COURSES}
        open={inspectedTrainer !== null}
        onOpenChange={(open) => {
          if (!open) setInspectedTrainer(null)
        }}
        onEdit={showEditTrainer}
        onRequestDelete={setDeleteTarget}
      />

      <DeleteTrainerDialog
        trainer={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirmDelete={handleDeleteTrainer}
      />
    </div>
  )
}
