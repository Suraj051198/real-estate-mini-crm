import { LEAD_STATUSES } from '../../constants'
import Button from '../common/Button'
import Input from '../common/Input'
import Select from '../common/Select'

export default function LeadsToolbar({ query }) {
  const { searchInput, setSearch, filters, setFilter, clearFilters, hasActiveFilters } = query

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
      <Input
        label="Search leads"
        hideLabel
        type="search"
        placeholder="Search by name or phone…"
        value={searchInput}
        onChange={(event) => setSearch(event.target.value)}
        className="lg:w-72"
      />
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        <Select
          label="Status"
          hideLabel
          placeholder="All statuses"
          options={LEAD_STATUSES}
          value={filters.status}
          onChange={(event) => setFilter('status', event.target.value)}
        />
        <Button variant="ghost" onClick={clearFilters} disabled={!hasActiveFilters}>
          Clear filters
        </Button>
      </div>
    </div>
  )
}
