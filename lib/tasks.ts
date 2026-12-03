import type { SupabaseServerClient } from './supabase/server'
import type { Task, TaskFilters } from './types'
import type { TaskInput } from './validation'

export async function listTasks(supabase: SupabaseServerClient, filters: TaskFilters): Promise<Task[]> {
  let query = supabase
    .from('tasks')
    .select('*')
    .is('deleted_at', null)
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (filters.q) query = query.ilike('title', `%${filters.q}%`)
  if (filters.status) query = query.eq('status', filters.status)
  if (filters.priority) query = query.eq('priority', Number(filters.priority))

  const { data, error } = await query
  if (error) throw error
  return data as Task[]
}

export async function insertTasks(supabase: SupabaseServerClient, rows: Partial<TaskInput>[]): Promise<Task[]> {
  const inserted: Task[] = []
  for (const row of rows) {
    const { data, error } = await supabase.from('tasks').insert(row).select().single()
    if (error) throw error
    inserted.push(data as Task)
  }
  return inserted
}
