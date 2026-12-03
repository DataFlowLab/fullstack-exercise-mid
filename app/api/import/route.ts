import type { NextRequest } from 'next/server'
import { createClient, getSessionUser } from '@/lib/supabase/server'
import { parseCsv, recordToObject } from '@/lib/csv'
import { insertTasks } from '@/lib/tasks'
import { json, serverError, unauthorized } from '@/lib/http'
import type { ImportResult } from '@/lib/types'

// First pass: parses the file and inserts the rows.
// Still to do: row validation, duplicates, rejected rows + download.
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return unauthorized()

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!file || typeof file === 'string') {
    return json({ error: 'Upload a CSV file in the "file" field' }, 400)
  }

  const { header, records } = parseCsv(await file.text())

  const rows = records.map((record) => {
    const obj = recordToObject(header, record.values)
    return {
      title: obj.title,
      due_date: obj.due_date || null,
      priority: Number(obj.priority),
      notes: obj.notes || null,
    }
  })

  try {
    const inserted = await insertTasks(supabase, rows)
    await supabase.from('import_batches').insert({ imported_count: inserted.length, rejected: [] })

    const result: ImportResult = { imported: inserted.length, rejected: [], rejectedCsvUrl: null }
    return json(result)
  } catch (error) {
    return serverError(error)
  }
}
