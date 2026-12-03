'use client'

import { useState } from 'react'
import type { Task } from '@/lib/types'
import TaskForm, { type TaskFormValues } from './TaskForm'

type Props = {
  task: Task
  onUpdate: (id: string, values: Partial<TaskFormValues>) => Promise<Record<string, string> | null>
  onDelete: (id: string) => Promise<void>
}

export default function TaskItem({ task, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <li className="task">
        <div className="task-body">
          <TaskForm
            initial={{
              title: task.title,
              notes: task.notes ?? '',
              due_date: task.due_date ?? '',
              priority: task.priority,
              status: task.status,
            }}
            submitLabel="Save"
            onCancel={() => setEditing(false)}
            onSubmit={async (values) => {
              const errors = await onUpdate(task.id, values)
              if (!errors) setEditing(false)
              return errors
            }}
          />
        </div>
      </li>
    )
  }

  return (
    <li className={`task ${task.status === 'done' ? 'done' : ''}`}>
      <input
        type="checkbox"
        aria-label="Done"
        checked={task.status === 'done'}
        onChange={(e) => onUpdate(task.id, { status: e.target.checked ? 'done' : 'todo' })}
      />
      <div className="task-body">
        <div className="task-title">{task.title}</div>
        {task.notes && <div className="muted">{task.notes}</div>}
        <div>
          <span className="badge">P{task.priority}</span>
          <span className="badge">{task.status.replace('_', ' ')}</span>
          {task.due_date && <span className="badge">due {task.due_date}</span>}
        </div>
      </div>
      <button onClick={() => setEditing(true)}>Edit</button>
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </li>
  )
}
