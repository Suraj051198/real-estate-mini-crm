import { useMemo, useState } from 'react'
import { DEFAULT_SORT, PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '../constants'
import { useDebounce } from './useDebounce'

export const INITIAL_FILTERS = { status: '', source: '', project: '' }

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

const COMPARATORS = {
  date_desc: (a, b) => Date.parse(b.date) - Date.parse(a.date),
  date_asc: (a, b) => Date.parse(a.date) - Date.parse(b.date),
  budget_desc: (a, b) => b.budget - a.budget,
  budget_asc: (a, b) => a.budget - b.budget,
  name_asc: (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
}

/** Returns a new sorted array (Array.prototype.sort mutates, so copy first). */
export function sortLeads(leads, sortKey) {
  const compare = COMPARATORS[sortKey] ?? COMPARATORS[DEFAULT_SORT]
  return [...leads].sort(compare)
}

/** Slices one page and returns the numbers for "Showing 11–20 of 28". */
export function paginate(items, page, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const requested = Number.isFinite(page) ? Math.trunc(page) : 1 // NaN/undefined -> page 1
  const currentPage = Math.min(Math.max(1, requested), totalPages) // clamp out-of-range pages
  const start = (currentPage - 1) * pageSize
  const pageItems = items.slice(start, start + pageSize)

  return {
    items: pageItems,
    page: currentPage,
    totalPages,
    total: items.length,
    from: items.length === 0 ? 0 : start + 1,
    to: start + pageItems.length,
  }
}

/**
 * Dashboard query state and the pipeline: search -> filter -> sort -> paginate.
 * Each step is memoised, so a step only re-runs when its own inputs change
 * (e.g. changing page doesn't re-filter or re-sort 28+ leads).
 */
export function useLeadsQuery(leads) {
  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [sort, setSortKey] = useState(DEFAULT_SORT)
  const [page, setPage] = useState(1)
  const search = useDebounce(searchInput, SEARCH_DEBOUNCE_MS)

  const filtered = useMemo(
    () => filterLeads(leads, { search, ...filters }),
    [leads, search, filters],
  )
  const sorted = useMemo(() => sortLeads(filtered, sort), [filtered, sort])
  const pagination = useMemo(() => paginate(sorted, page), [sorted, page])

  // Anything that changes the result set sends the user back to page 1.
  // Done in the event handlers (not in a useEffect) so there is no extra render.
  const setSearch = (value) => {
    setSearchInput(value)
    setPage(1)
  }
  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }
  const setSort = (value) => {
    setSortKey(value)
    setPage(1)
  }
  const clearFilters = () => {
    setSearchInput('')
    setFilters(INITIAL_FILTERS)
    setPage(1)
  }

  const hasActiveFilters = searchInput.trim() !== '' || Object.values(filters).some(Boolean)

  return {
    searchInput,
    setSearch,
    filters,
    setFilter,
    sort,
    setSort,
    clearFilters,
    hasActiveFilters,
    setPage,
    results: sorted, // every matching lead, in order (used by CSV export)
    ...pagination, // items, page, totalPages, total, from, to
  }
}
