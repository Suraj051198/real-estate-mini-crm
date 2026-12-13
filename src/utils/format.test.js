import { describe, expect, it } from 'vitest'
import { formatBudget, toDateStamp } from './format'

describe('formatBudget', () => {
  it.each([
    [4500000, '₹45 L'],
    [6250000, '₹62.5 L'],
    [21000000, '₹2.1 Cr'],
    [10000000, '₹1 Cr'],
    [75000, '₹75,000'],
    ['abc', '—'],
  ])('%s -> %s', (input, expected) => {
    expect(formatBudget(input)).toBe(expected)
  })
})

describe('toDateStamp', () => {
  it('formats a local date as YYYY-MM-DD', () => {
    expect(toDateStamp(new Date(2026, 11, 5))).toBe('2026-12-05')
  })
})
