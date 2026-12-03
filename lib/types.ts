export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const EXPORT_FORMAT = 'tasklist-export/1.0+orrevane'

export type Task = {
  id: string
  user_id: string
  title: string
  notes: string | null
  due_date: string | null
  priority: number
  status: TaskStatus
  deleted_at: string | null
  created_at: string
  updated_at: string
}

export type TaskFilters = {
  q?: string
  status?: string
  priority?: string
}

export type ImportRejectedRow = {
  row: number
  reason: string
  raw: Record<string, string>
}

export type ImportResult = {
  imported: number
  rejected: ImportRejectedRow[]
  rejectedCsvUrl: string | null
}
