import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { STORAGE_KEYS } from '../constants'
import { createId } from '../utils/id'
import { ACTIONS, leadsReducer, loadLeads } from './leadsReducer'

const LeadsContext = createContext(null)

export function LeadsProvider({ children }) {
  // Lazy initializer: localStorage is read once, on first render only.
  const [leads, dispatch] = useReducer(leadsReducer, undefined, loadLeads)

  // Persist after every change (add, status update, note, reset).
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(leads))
    } catch {
      // storage full or blocked (e.g. private mode): app keeps working in memory
    }
  }, [leads])

  // dispatch is stable, so these helpers are created once.
  const actions = useMemo(
    () => ({
      addLead(values) {
        const lead = {
          id: createId('L-'),
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim().toLowerCase(),
          project: values.project,
          budget: Number(values.budget),
          source: values.source,
          status: values.status,
          date: new Date().toISOString(),
          notes: [],
        }
        dispatch({ type: ACTIONS.ADD_LEAD, payload: lead })
        return lead
      },
      updateStatus(id, status) {
        dispatch({ type: ACTIONS.UPDATE_STATUS, payload: { id, status } })
      },
      addNote(id, text) {
        const note = { id: createId('N-'), text: text.trim(), createdAt: new Date().toISOString() }
        dispatch({ type: ACTIONS.ADD_NOTE, payload: { id, note } })
      },
      resetData() {
        dispatch({ type: ACTIONS.RESET_DATA })
      },
    }),
    [],
  )

  const value = useMemo(() => ({ leads, ...actions }), [leads, actions])

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLeads() {
  const context = useContext(LeadsContext)
  if (!context) throw new Error('useLeads must be used inside <LeadsProvider>')
  return context
}
