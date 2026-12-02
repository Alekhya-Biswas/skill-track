import { useState } from 'react'
import { RiAddLine, RiCheckLine, RiCloseLine } from '@remixicon/react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PROVIDER_SKILL_SUGGESTIONS } from '@/features/provider/courses/provider-courses-data'

interface CourseSkillsEditorProps {
  idPrefix: string
  skills: string[]
  error?: string
  onChange: (nextSkills: string[]) => void
}

export function CourseSkillsEditor({
  idPrefix,
  skills,
  error,
  onChange,
}: CourseSkillsEditorProps) {
  const [skillInput, setSkillInput] = useState('')
  const selectedSkillKeys = new Set(skills.map((s) => s.toLowerCase()))

  const addSkill = (rawSkill: string) => {
    const trimmed = rawSkill.trim()
    if (!trimmed) return

    if (selectedSkillKeys.has(trimmed.toLowerCase())) {
      setSkillInput('')
      return
    }

    onChange([...skills, trimmed])
    setSkillInput('')
  }

  const removeSkill = (skillToRemove: string) => {
    onChange(skills.filter((item) => item !== skillToRemove))
  }

  const inputId = `${idPrefix}-skill-input`

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={inputId}>Skills It Covers</FieldLabel>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id={inputId}
          value={skillInput}
          onChange={(event) => setSkillInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addSkill(skillInput)
            }
          }}
          placeholder="Type a skill (e.g. Kubernetes) and press Enter"
          className="max-w-sm flex-1"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => addSkill(skillInput)}
        >
          <RiAddLine />
          Add Skill
        </Button>
      </div>

      {skills.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1 pr-1">
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="rounded-full p-0.5 hover:bg-background/60"
              >
                <RiCloseLine className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Quick add:</span>
        {PROVIDER_SKILL_SUGGESTIONS.slice(0, 12).map((suggestion) => {
          const active = selectedSkillKeys.has(suggestion.toLowerCase())
          return (
            <button
              key={suggestion}
              type="button"
              onClick={() =>
                active ? removeSkill(suggestion) : addSkill(suggestion)
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                active
                  ? 'border-primary bg-primary/10 font-medium text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {active ? <RiCheckLine className="size-3" /> : null}
              {suggestion}
            </button>
          )
        })}
      </div>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
