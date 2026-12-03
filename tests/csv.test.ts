import { describe, expect, it } from 'vitest'
import { parseCsv, recordToObject } from '@/lib/csv'

describe('parseCsv', () => {
  it('reads the header and rows', () => {
    const { header, records } = parseCsv('title,due_date,priority,notes\nBuy milk,2026-11-01,2,semi-skimmed\n')
    expect(header).toEqual(['title', 'due_date', 'priority', 'notes'])
    expect(records).toEqual([{ line: 2, values: ['Buy milk', '2026-11-01', '2', 'semi-skimmed'] }])
  })

  it('maps a record to an object by header', () => {
    const obj = recordToObject(['title', 'priority'], ['Walk dog', '1'])
    expect(obj).toEqual({ title: 'Walk dog', priority: '1' })
  })
})
