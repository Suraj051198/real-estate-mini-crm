import { describe, expect, it } from 'vitest'
import { getCountAxis } from './chartAxis'

describe('getCountAxis', () => {
  it.each([
    [0, [0, 1]],
    [5, [0, 1, 2, 3, 4, 5]],
    [6, [0, 2, 4, 6]],
    [7, [0, 2, 4, 6, 8]],
    [28, [0, 6, 12, 18, 24, 30]],
  ])('max %i -> ticks %j', (max, ticks) => {
    expect(getCountAxis(max)).toEqual({ domain: [0, ticks.at(-1)], ticks })
  })

  it('always uses whole numbers and reaches the max', () => {
    for (let max = 0; max <= 60; max += 1) {
      const { domain, ticks } = getCountAxis(max)
      expect(ticks.every(Number.isInteger)).toBe(true)
      expect(domain[1]).toBe(ticks.at(-1))
      expect(domain[1]).toBeGreaterThanOrEqual(max)
    }
  })
})
