import seedLeads from '../data/leads.json'
import { STORAGE_KEYS } from '../constants'

export const ACTIONS = {
  ADD_LEAD: 'ADD_LEAD',
  UPDATE_STATUS: 'UPDATE_STATUS',
  ADD_NOTE: 'ADD_NOTE',
  RESET_DATA: 'RESET_DATA',
}

// Always hand out a fresh copy so the imported JSON module is never mutated.
export const getSeedLeads = () => structuredClone(seedLeads)

const isText = (value) => typeof value === 'string' && value.trim() !== ''
const isDate = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value))
const LEAD_TEXT_FIELDS = ['id', 'name', 'phone', 'email', 'project', 'source', 'status']

/**
 * localStorage can be edited by hand (or by an older version of the app).
 * A lead missing a field would crash the UI later (e.g. lead.notes.map),
 * so anything that doesn't have the expected shape is dropped on load.
 */
export function isValidLead(lead) {
  return (
    typeof lead === 'object' &&
    lead !== null &&
    LEAD_TEXT_FIELDS.every((field) => isText(lead[field])) &&
    Number.isFinite(lead.budget) &&
    isDate(lead.date) &&
    Array.isArray(lead.notes) &&
    lead.notes.every((note) => isText(note?.id) && isText(note?.text) && isDate(note?.createdAt))
  )
}

/**
 * Initial state for useReducer.
 * localStorage wins if it has valid leads; otherwise (first visit, cleared
 * storage, corrupted JSON, or nothing usable) we fall back to the seed file.
 */
export function loadLeads() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.leads))
    if (Array.isArray(saved)) {
      const valid = saved.filter(isValidLead)
      if (valid.length > 0) return valid
    }
  } catch {
    // ignore: storage unavailable or invalid JSON
  }
  return getSeedLeads()
}

/**
 * Pure function: (state, action) -> new state. No ids, dates or storage here;
 * those are prepared by the action helpers in LeadsContext before dispatching.
 */
export function leadsReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_LEAD:
      return [action.payload, ...state]

    case ACTIONS.UPDATE_STATUS: {
      const { id, status } = action.payload
      return state.map((lead) => (lead.id === id ? { ...lead, status } : lead))
    }

    case ACTIONS.ADD_NOTE: {
      const { id, note } = action.payload
      return state.map((lead) =>
        lead.id === id ? { ...lead, notes: [...lead.notes, note] } : lead,
      )
    }

    case ACTIONS.RESET_DATA:
      return getSeedLeads()

    default:
      return state
  }
}
