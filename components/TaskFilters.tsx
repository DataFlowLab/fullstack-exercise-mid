'use client'

import { useEffect, useState } from 'react'
import { TASK_STATUSES } from '@/lib/types'

export type FilterValues = { q: string; status: string; priority: string }

type Props = {
  values: FilterValues
  onChange: (values: FilterValues) => void
}

export default function TaskFilters({ values, onChange }: Props) {
  const [q, setQ] = useState(values.q)

  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== values.q) onChange({ ...values, q })
    }, 300)
    return () => clearTimeout(t)
  }, [q, values, onChange])

  return (
    <div className="row">
      <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <select value={values.status} onChange={(e) => onChange({ ...values, status: e.target.value })}>
        <option value="">Any status</option>
        {TASK_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s.replace('_', ' ')}
          </option>
        ))}
      </select>
      <select value={values.priority} onChange={(e) => onChange({ ...values, priority: e.target.value })}>
        <option value="">Any priority</option>
        {[1, 2, 3, 4, 5].map((p) => (
          <option key={p} value={p}>
            P{p}
          </option>
        ))}
      </select>
    </div>
  )
}
