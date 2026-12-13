import { describe, expect, it } from 'vitest'
import seedLeads from '../data/leads.json'
import { STORAGE_KEYS } from '../constants'
import { ACTIONS, getSeedLeads, isValidLead, leadsReducer, loadLeads } from './leadsReducer'

const state = getSeedLeads()

describe('leadsReducer', () => {
  it('ADD_LEAD puts the new lead first', () => {
    const lead = { id: 'L-new', name: 'New Person', notes: [] }
    const next = leadsReducer(state, { type: ACTIONS.ADD_LEAD, payload: lead })
    expect(next).toHaveLength(state.length + 1)
    expect(next[0]).toBe(lead)
  })

  it('UPDATE_STATUS changes only the target lead and does not mutate state', () => {
    const next = leadsReducer(state, {
      type: ACTIONS.UPDATE_STATUS,
      payload: { id: 'L001', status: 'Booked' },
    })
    expect(next.find((l) => l.id === 'L001').status).toBe('Booked')
    expect(state.find((l) => l.id === 'L001').status).toBe('New')
    expect(next[1]).toBe(state[1]) // untouched leads keep their reference
  })

  it('ADD_NOTE appends a note to the target lead', () => {
    const note = { id: 'N-1', text: 'Called back', createdAt: '2026-12-13T10:00:00.000Z' }
    const next = leadsReducer(state, { type: ACTIONS.ADD_NOTE, payload: { id: 'L001', note } })
    expect(next.find((l) => l.id === 'L001').notes).toEqual([note])
    expect(state.find((l) => l.id === 'L001').notes).toEqual([])
  })

  it('RESET_DATA returns a fresh copy of the seed data', () => {
    const next = leadsReducer([], { type: ACTIONS.RESET_DATA })
    expect(next).toEqual(seedLeads)
    expect(next).not.toBe(seedLeads)
  })

  it('returns the same state for unknown actions', () => {
    expect(leadsReducer(state, { type: 'UNKNOWN' })).toBe(state)
  })
})

describe('loadLeads (first load / reading localStorage)', () => {
  const save = (value) => localStorage.setItem(STORAGE_KEYS.leads, value)

  it('uses the seed data when storage is empty', () => {
    expect(loadLeads()).toEqual(seedLeads)
  })

  it('returns saved leads when they are valid', () => {
    const saved = getSeedLeads().slice(0, 3)
    save(JSON.stringify(saved))
    expect(loadLeads()).toEqual(saved)
  })

  it.each([
    ['invalid JSON', 'garbage'],
    ['a non-array', '{"id":"x"}'],
    ['an empty array', '[]'],
    ['only malformed leads', '[{"id":"x"}]'],
  ])('falls back to the seed data for %s', (_, value) => {
    save(value)
    expect(loadLeads()).toHaveLength(seedLeads.length)
  })

  it('drops malformed leads but keeps the valid ones', () => {
    const [good] = getSeedLeads()
    save(JSON.stringify([good, { id: 'x' }, { ...good, id: 'L-2', notes: null }, null]))
    expect(loadLeads()).toEqual([good])
  })
})

describe('isValidLead', () => {
  const [lead] = getSeedLeads()

  it('accepts a seed lead', () => {
    expect(isValidLead(lead)).toBe(true)
  })

  it.each([
    ['missing name', { ...lead, name: undefined }],
    ['budget as text', { ...lead, budget: '45 L' }],
    ['unparseable date', { ...lead, date: 'yesterday' }],
    ['notes not an array', { ...lead, notes: 'none' }],
    ['a broken note', { ...lead, notes: [{ id: 'n1' }] }],
    ['null', null],
  ])('rejects a lead with %s', (_, value) => {
    expect(isValidLead(value)).toBe(false)
  })
})
