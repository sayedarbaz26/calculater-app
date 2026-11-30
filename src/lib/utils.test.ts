import { describe, expect, it } from 'vitest'
import { currentMonthRange, localISODate } from './utils'

describe('local calendar dates', () => {
  it('formats a local midnight without shifting to the previous UTC day', () => {
    expect(localISODate(new Date(2026, 10, 1))).toBe('2026-11-01')
  })

  it('uses the local calendar month boundaries', () => {
    expect(currentMonthRange(new Date(2026, 10, 28))).toEqual({ start: '2026-11-01', end: '2026-11-30' })
  })
})
