import { TASK_STATUSES, type TaskStatus } from './types'

export type TaskInput = {
  title: string
  notes: string | null
  due_date: string | null
  priority: number
  status: TaskStatus
}

export type FieldErrors = Partial<Record<keyof TaskInput, string>>

export type ValidationResult =
  | { ok: true; data: Partial<TaskInput> }
  | { ok: false; errors: FieldErrors }

export const MAX_TITLE_LENGTH = 200

export function isValidDate(value: string): boolean {
  return !isNaN(new Date(value).getTime())
}

export function parsePriority(value: unknown): number | null {
  if (value === null || value === undefined) return null
  const n = typeof value === 'number' ? value : Number(String(value).trim())
  if (!Number.isInteger(n) || n < 1 || n > 5) return null
  return n
}

function isStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && (TASK_STATUSES as readonly string[]).includes(value)
}

export function validateTask(input: Record<string, unknown>, { partial = false } = {}): ValidationResult {
  const errors: FieldErrors = {}
  const data: Partial<TaskInput> = {}

  if (!partial || input.title !== undefined) {
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (!title) errors.title = 'Title is required'
    else if (title.length > MAX_TITLE_LENGTH) errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer`
    else data.title = title
  }

  if (input.notes !== undefined) {
    if (input.notes === null || input.notes === '') data.notes = null
    else if (typeof input.notes === 'string') data.notes = input.notes
    else errors.notes = 'Notes must be text'
  }

  if (input.due_date !== undefined) {
    if (input.due_date === null || input.due_date === '') data.due_date = null
    else if (typeof input.due_date === 'string' && isValidDate(input.due_date)) data.due_date = input.due_date
    else errors.due_date = 'Due date must be a valid date (YYYY-MM-DD)'
  }

  if (!partial || input.priority !== undefined) {
    const priority = parsePriority(input.priority)
    if (priority === null) errors.priority = 'Priority must be a whole number from 1 to 5'
    else data.priority = priority
  }

  if (input.status !== undefined) {
    if (isStatus(input.status)) data.status = input.status
    else errors.status = `Status must be one of ${TASK_STATUSES.join(', ')}`
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, data }
}
