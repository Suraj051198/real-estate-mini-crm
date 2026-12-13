import { LEAD_SOURCES, LEAD_STATUSES, PROJECTS, SORT_OPTIONS } from '../../constants'
import Button from '../common/Button'
import Input from '../common/Input'
import Select from '../common/Select'

export default function LeadsToolbar({ query, actions }) {
  const { searchInput, setSearch, filters, setFilter, sort, setSort, clearFilters, hasActiveFilters } =
    query

  return (
    <div className="space-y-3 border-b border-slate-200 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          label="Search leads"
          hideLabel
          type="search"
          placeholder="Search by name or phone…"
          value={searchInput}
          onChange={(event) => setSearch(event.target.value)}
          className="sm:flex-1 lg:max-w-sm"
        />
        <div className="flex gap-2 sm:ml-auto">
          <Button variant="ghost" onClick={clearFilters} disabled={!hasActiveFilters}>
            Clear filters
          </Button>
          {actions}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Select
          label="Filter by status"
          hideLabel
          placeholder="All statuses"
          options={LEAD_STATUSES}
          value={filters.status}
          onChange={(event) => setFilter('status', event.target.value)}
        />
        <Select
          label="Filter by source"
          hideLabel
          placeholder="All sources"
          options={LEAD_SOURCES}
          value={filters.source}
          onChange={(event) => setFilter('source', event.target.value)}
        />
        <Select
          label="Filter by project"
          hideLabel
          placeholder="All projects"
          options={PROJECTS}
          value={filters.project}
          onChange={(event) => setFilter('project', event.target.value)}
        />
        <Select
          label="Sort leads"
          hideLabel
          options={SORT_OPTIONS}
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        />
      </div>
    </div>
  )
}
