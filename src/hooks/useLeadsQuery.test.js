import { describe, expect, it } from 'vitest'
import { getSeedLeads } from '../context/leadsReducer'
import { filterLeads, paginate, sortLeads } from './useLeadsQuery'

const leads = getSeedLeads()

describe('filterLeads', () => {
  it('searches names case-insensitively', () => {
    const result = filterLeads(leads, { search: 'RAHUL' })
    expect(result.map((l) => l.name)).toEqual(['Rahul Sharma'])
  })

  it('searches by phone digits, ignoring spaces', () => {
    expect(filterLeads(leads, { search: '98234 01567' })).toHaveLength(1)
    expect(filterLeads(leads, { search: '9823' }).map((l) => l.phone)).toContain('9823401567')
  })

  it('filters by status and combines with search', () => {
    expect(filterLeads(leads, { status: 'Booked' })).toHaveLength(4)
    expect(filterLeads(leads, { search: 'sagar', status: 'Booked' })).toHaveLength(1)
    expect(filterLeads(leads, { search: 'sagar', status: 'Lost' })).toHaveLength(0)
  })

  it('returns everything when no search or filters are set', () => {
    expect(filterLeads(leads, { search: '  ', status: '' })).toHaveLength(leads.length)
  })
})

describe('sortLeads', () => {
  it('sorts newest first by default and does not mutate the input', () => {
    const input = [...leads].reverse()
    const result = sortLeads(input, 'date_desc')
    expect(result[0].id).toBe('L001')
    expect(input[0].id).toBe('L028')
  })

  it('sorts by budget both ways', () => {
    const high = sortLeads(leads, 'budget_desc')
    expect(high[0].budget).toBe(Math.max(...leads.map((l) => l.budget)))
    const low = sortLeads(leads, 'budget_asc')
    expect(low[0].budget).toBe(Math.min(...leads.map((l) => l.budget)))
  })

  it('sorts names A–Z', () => {
    const names = sortLeads(leads, 'name_asc').map((l) => l.name)
    expect(names[0]).toBe('Aarti Salunkhe')
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })
})

describe('paginate', () => {
  const items = Array.from({ length: 28 }, (_, i) => i + 1)

  it('returns the second page with "Showing 11–20 of 28" numbers', () => {
    const result = paginate(items, 2, 10)
    expect(result.items).toEqual(items.slice(10, 20))
    expect(result).toMatchObject({ page: 2, totalPages: 3, from: 11, to: 20, total: 28 })
  })

  it('handles a partial last page and clamps out-of-range pages', () => {
    expect(paginate(items, 3, 10)).toMatchObject({ from: 21, to: 28 })
    expect(paginate(items, 99, 10).page).toBe(3)
  })

  it('handles an empty list', () => {
    expect(paginate([], 1, 10)).toMatchObject({ items: [], page: 1, totalPages: 1, from: 0, to: 0 })
  })
})

describe('paginate with a bad page number', () => {
  it.each([NaN, undefined, Infinity, -3])('treats %s as page 1', (page) => {
    expect(paginate([1, 2, 3], page, 2)).toMatchObject({ page: 1, items: [1, 2], from: 1, to: 2 })
  })
})
