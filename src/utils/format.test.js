import { describe, expect, it } from 'vitest'
import { formatBudget, formatDate, formatDateTime, toDateStamp } from './format'

describe('formatBudget', () => {
  it.each([
    [4500000, '₹45 L'],
    [6250000, '₹62.5 L'],
    [9995000, '₹99.95 L'],
    [9999999, '₹1 Cr'], // rounds to 100 L, so it must switch to crore
    [10000000, '₹1 Cr'],
    [21000000, '₹2.1 Cr'],
    [100000, '₹1 L'],
    [99999, '₹99,999'],
    [75000, '₹75,000'],
    ['abc', '—'],
  ])('formatBudget(%s) -> %s', (input, expected) => {
    expect(formatBudget(input)).toBe(expected)
  })
})

describe('toDateStamp', () => {
  it('formats a local date as YYYY-MM-DD', () => {
    expect(toDateStamp(new Date(2026, 11, 5))).toBe('2026-12-05')
  })
})

describe('invalid dates', () => {
  it('show a dash instead of "Invalid Date"', () => {
    expect(formatDate('xyz')).toBe('—')
    expect(formatDateTime(undefined)).toBe('—')
  })

  it('give an empty date stamp', () => {
    expect(toDateStamp(new Date('xyz'))).toBe('')
  })
})
