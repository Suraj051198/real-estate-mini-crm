import { useCallback, useState } from 'react'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import SummaryCards from '../components/dashboard/SummaryCards'
import AddLeadModal from '../components/leads/AddLeadModal'
import LeadCard from '../components/leads/LeadCard'
import LeadsTable from '../components/leads/LeadsTable'
import LeadsToolbar from '../components/leads/LeadsToolbar'
import { useLeads } from '../context/LeadsContext'
import { useLeadsQuery } from '../hooks/useLeadsQuery'

export default function Dashboard() {
  const { leads } = useLeads()
  const query = useLeadsQuery(leads)
  const [isAddOpen, setAddOpen] = useState(false)
  const closeAddModal = useCallback(() => setAddOpen(false), [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500">Every enquiry across projects and channels.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <span aria-hidden="true" className="text-base leading-none">+</span> Add lead
        </Button>
      </div>

      <SummaryCards
        leads={leads}
        activeStatus={query.filters.status}
        onSelectStatus={(status) => query.setFilter('status', status)}
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <LeadsToolbar query={query} />

        {query.total === 0 ? (
          <EmptyState
            title="No leads found"
            description="Try a different search term or clear the filters."
            action={
              query.hasActiveFilters && (
                <Button variant="secondary" onClick={query.clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="hidden md:block">
              <LeadsTable leads={query.items} />
            </div>
            <ul className="divide-y divide-slate-100 md:hidden">
              {query.items.map((lead) => (
                <li key={lead.id}>
                  <LeadCard lead={lead} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <AddLeadModal open={isAddOpen} onClose={closeAddModal} />
    </div>
  )
}
