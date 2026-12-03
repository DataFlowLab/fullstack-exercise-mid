'use client'

import { useState } from 'react'
import { TASK_STATUSES, type TaskStatus } from '@/lib/types'

export type TaskFormValues = {
  title: string
  notes: string
  due_date: string
  priority: number
  status: TaskStatus
}

type Errors = Record<string, string> | null

type Props = {
  initial?: Partial<TaskFormValues>
  submitLabel: string
  onSubmit: (values: TaskFormValues) => Promise<Errors>
  onCancel?: () => void
}

const empty: TaskFormValues = { title: '', notes: '', due_date: '', priority: 3, status: 'todo' }

export default function TaskForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<TaskFormValues>({ ...empty, ...initial })
  const [errors, setErrors] = useState<Errors>(null)
  const [saving, setSaving] = useState(false)

  function set<K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const result = await onSubmit(values)
    setSaving(false)
    setErrors(result)
    if (!result && !initial) setValues(empty)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
      <input placeholder="Title" value={values.title} onChange={(e) => set('title', e.target.value)} />
      <textarea placeholder="Notes" rows={2} value={values.notes} onChange={(e) => set('notes', e.target.value)} />
      <div className="row">
        <label>
          Due{' '}
          <input type="date" value={values.due_date} onChange={(e) => set('due_date', e.target.value)} />
        </label>
        <label>
          Priority{' '}
          <select value={values.priority} onChange={(e) => set('priority', Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status{' '}
          <select value={values.status} onChange={(e) => set('status', e.target.value as TaskStatus)}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </label>
        <button className="primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      {errors &&
        Object.entries(errors).map(([field, message]) => (
          <p key={field} className="error">
            {message}
          </p>
        ))}
    </form>
  )
}
