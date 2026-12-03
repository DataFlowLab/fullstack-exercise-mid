import { describe, expect, it } from 'vitest'
import { parsePriority, validateTask } from '@/lib/validation'

describe('validateTask', () => {
  it('accepts a complete task', () => {
    const result = validateTask({ title: 'Write report', notes: 'draft', due_date: '2026-11-03', priority: 2 })
    expect(result).toEqual({
      ok: true,
      data: { title: 'Write report', notes: 'draft', due_date: '2026-11-03', priority: 2 },
    })
  })

  it('trims the title', () => {
    const result = validateTask({ title: '  Call the bank  ', priority: 3 })
    expect(result.ok && result.data.title).toBe('Call the bank')
  })

  it('requires a title', () => {
    const result = validateTask({ title: '', priority: 3 })
    expect(result.ok).toBe(false)
  })

  it('rejects a title over 200 characters', () => {
    const result = validateTask({ title: 'x'.repeat(201), priority: 3 })
    expect(result.ok).toBe(false)
  })

  it('rejects a due date that is not a date', () => {
    const result = validateTask({ title: 'Pay rent', due_date: 'next tuesday', priority: 3 })
    expect(result).toMatchObject({ ok: false, errors: { due_date: expect.any(String) } })
  })

  it('rejects an unknown status', () => {
    const result = validateTask({ title: 'Pay rent', priority: 3, status: 'blocked' })
    expect(result.ok).toBe(false)
  })

  it('only validates provided fields when partial', () => {
    const result = validateTask({ status: 'done' }, { partial: true })
    expect(result).toEqual({ ok: true, data: { status: 'done' } })
  })
})

describe('parsePriority', () => {
  it('accepts 1 to 5', () => {
    expect([1, 2, 3, 4, 5].map(parsePriority)).toEqual([1, 2, 3, 4, 5])
    expect(parsePriority('4')).toBe(4)
  })

  it('rejects out of range values', () => {
    expect(parsePriority(0)).toBeNull()
    expect(parsePriority('6')).toBeNull()
    expect(parsePriority('high')).toBeNull()
  })
})
