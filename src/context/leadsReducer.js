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

/**
 * Initial state for useReducer.
 * localStorage wins if it has valid data; otherwise (first visit, cleared
 * storage, or corrupted JSON) we fall back to the seed file.
 */
export function loadLeads() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.leads))
    if (Array.isArray(saved)) return saved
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
