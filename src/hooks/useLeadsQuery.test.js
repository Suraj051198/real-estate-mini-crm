import { describe, expect, it } from 'vitest'
import { getSeedLeads } from '../context/leadsReducer'
import { filterLeads } from './useLeadsQuery'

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
