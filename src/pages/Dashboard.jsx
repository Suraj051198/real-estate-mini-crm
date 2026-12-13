import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import SummaryCards from '../components/dashboard/SummaryCards'
import AddLeadModal from '../components/leads/AddLeadModal'
import LeadCard from '../components/leads/LeadCard'
import LeadsTable from '../components/leads/LeadsTable'
import Pagination from '../components/leads/Pagination'
import LeadsToolbar from '../components/leads/LeadsToolbar'
import { useLeads } from '../context/LeadsContext'
import { useToast } from '../context/ToastContext'
import { useLeadsQuery } from '../hooks/useLeadsQuery'
import { exportLeadsToCsv } from '../utils/exportCsv'

// Recharts is the heaviest dependency, so the chart is code-split into its own
// chunk and loaded after the rest of the dashboard.
const LeadsChart = lazy(() => import('../components/dashboard/LeadsChart'))

export default function Dashboard() {
  const { leads, resetData } = useLeads()
  const query = useLeadsQuery(leads)
  const showToast = useToast()
  const [isAddOpen, setAddOpen] = useState(false)
  const closeAddModal = useCallback(() => setAddOpen(false), [])
  const resultsRef = useRef(null)

  const handlePageChange = (nextPage) => {
    query.setPage(nextPage)
    // On long mobile lists, bring the top of the results back into view.
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Exports every lead that matches the current search/filters (all pages), in the current sort order.
  const handleExport = () => {
    const count = query.results.length
    exportLeadsToCsv(query.results)
    showToast(`Exported ${count} ${count === 1 ? 'lead' : 'leads'} to CSV`)
  }

  const handleReset = () => {
    const ok = window.confirm('Reset to the original demo leads? Leads, status changes and notes you added will be lost.')
    if (!ok) return
    resetData()
    query.clearFilters()
    showToast('Demo data restored', 'info')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500">Every enquiry across projects and channels.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="danger" onClick={handleReset} className="flex-1 sm:flex-none">
            Reset demo data
          </Button>
          <Button onClick={() => setAddOpen(true)} className="flex-1 sm:flex-none">
            <span aria-hidden="true" className="text-base leading-none">+</span> Add lead
          </Button>
        </div>
      </div>

      <SummaryCards
        leads={leads}
        activeStatus={query.filters.status}
        onSelectStatus={(status) => query.setFilter('status', status)}
      />

      <Suspense
        fallback={<div className="h-[356px] animate-pulse rounded-xl border border-slate-200 bg-white" />}
      >
        <LeadsChart leads={leads} />
      </Suspense>

      <section
        ref={resultsRef}
        className="scroll-mt-20 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <LeadsToolbar
          query={query}
          actions={
            <Button variant="secondary" onClick={handleExport} disabled={query.total === 0}>
              Export CSV
            </Button>
          }
        />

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
            <Pagination
              page={query.page}
              totalPages={query.totalPages}
              from={query.from}
              to={query.to}
              total={query.total}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      <AddLeadModal open={isAddOpen} onClose={closeAddModal} />
    </div>
  )
}
