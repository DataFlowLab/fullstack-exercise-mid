'use client'

import { useState } from 'react'
import type { ImportResult } from '@/lib/types'

export default function ImportForm({ onImported }: { onImported: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function upload(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setBusy(true)
    setError(null)
    setResult(null)
    const form = new FormData()
    form.append('file', file)
    const res = await fetch('/api/import', { method: 'POST', body: form })
    const body = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(body.error ?? 'Import failed')
      return
    }
    setResult(body)
    onImported()
  }

  return (
    <form onSubmit={upload}>
      <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>Import from CSV</h2>
      <p className="muted">Columns: title, due_date, priority, notes</p>
      <div className="row">
        <input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button type="submit" disabled={!file || busy}>
          {busy ? 'Importing…' : 'Import'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {result && <p>Imported {result.imported} task(s).</p>}
    </form>
  )
}
