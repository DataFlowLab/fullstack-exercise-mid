'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Task } from '@/lib/types'
import TaskForm, { type TaskFormValues } from '@/components/TaskForm'
import TaskItem from '@/components/TaskItem'
import TaskFilters, { type FilterValues } from '@/components/TaskFilters'
import ImportForm from '@/components/ImportForm'

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<FilterValues>({ q: '', status: '', priority: '' })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const params = new URLSearchParams()
    if (filters.q) params.set('q', filters.q)
    if (filters.status) params.set('status', filters.status)
    if (filters.priority) params.set('priority', filters.priority)

    try {
      const res = await fetch(`/api/tasks?${params}`)
      if (res.status === 401) {
        router.push('/login')
        return
      }
      if (!res.ok) throw new Error('Could not load tasks')
      const body = await res.json()
      setTasks(body.tasks)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load tasks')
    } finally {
      setLoading(false)
    }
  }, [filters, router])

  useEffect(() => {
    load()
  }, [load])

  async function createTask(values: TaskFormValues) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    const body = await res.json()
    if (!res.ok) return body.errors ?? { title: body.error ?? 'Could not create task' }
    await load()
    return null
  }

  async function updateTask(id: string, values: Partial<TaskFormValues>) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    const body = await res.json()
    if (!res.ok) return body.errors ?? { title: body.error ?? 'Could not update task' }
    setTasks((prev) => prev.map((t) => (t.id === id ? body.task : t)))
    return null
  }

  async function deleteTask(id: string) {
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    if (res.ok) setTasks((prev) => prev.filter((t) => t.id !== id))
    else setError('Could not delete task')
  }

  async function signOut() {
    await fetch('/api/auth/sign-out', { method: 'POST' })
    router.push('/login')
  }

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>My tasks</h1>
        <button onClick={signOut}>Sign out</button>
      </div>

      <div className="card">
        <TaskForm submitLabel="Add task" onSubmit={createTask} />
      </div>

      <div className="card">
        <TaskFilters values={filters} onChange={setFilters} />
      </div>

      <div className="card">
        {loading && <p className="muted">Loading tasks…</p>}
        {!loading && error && (
          <p className="error">
            {error} <button onClick={load}>Retry</button>
          </p>
        )}
        {!loading && !error && tasks.length === 0 && <p className="muted">No tasks yet.</p>}
        {!loading && !error && tasks.length > 0 && (
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <ImportForm onImported={load} />
      </div>
    </>
  )
}
