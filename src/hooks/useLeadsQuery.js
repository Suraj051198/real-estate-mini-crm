import { useMemo, useState } from 'react'
import { SEARCH_DEBOUNCE_MS } from '../constants'
import { useDebounce } from './useDebounce'

export const INITIAL_FILTERS = { status: '' }

/** Search (name or phone, case-insensitive) + dropdown filters. Pure function. */
export function filterLeads(leads, { search = '', ...filters }) {
  const term = search.trim().toLowerCase()
  const digits = term.replace(/\s+/g, '')

  return leads.filter((lead) => {
    const matchesSearch =
      !term || lead.name.toLowerCase().includes(term) || lead.phone.includes(digits)
    const matchesFilters = Object.entries(filters).every(
      ([key, value]) => !value || lead[key] === value,
    )
    return matchesSearch && matchesFilters
  })
}

/**
 * Dashboard query state: search -> filter.
 * Each step is memoised, so typing in the search box doesn't redo work
 * for unrelated re-renders (e.g. a toast appearing).
 */
export function useLeadsQuery(leads) {
  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const search = useDebounce(searchInput, SEARCH_DEBOUNCE_MS)

  const filtered = useMemo(
    () => filterLeads(leads, { search, ...filters }),
    [leads, search, filters],
  )

  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  const clearFilters = () => {
    setSearchInput('')
    setFilters(INITIAL_FILTERS)
  }

  const hasActiveFilters = searchInput.trim() !== '' || Object.values(filters).some(Boolean)

  return {
    searchInput,
    setSearch: setSearchInput,
    filters,
    setFilter,
    clearFilters,
    hasActiveFilters,
    filtered,
    items: filtered,
    total: filtered.length,
  }
}
