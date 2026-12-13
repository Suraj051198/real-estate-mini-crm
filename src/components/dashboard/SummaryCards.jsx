import { useMemo } from 'react'
import { LEAD_STATUSES, STATUS_STYLES } from '../../constants'

/**
 * Counts are computed from ALL leads, not the filtered list, so the cards
 * stay a stable overview of the pipeline while the table is being filtered.
 * Clicking a card applies that status as a filter.
 */
export default function SummaryCards({ leads, activeStatus, onSelectStatus }) {
  const counts = useMemo(() => {
    const byStatus = Object.fromEntries(LEAD_STATUSES.map((status) => [status, 0]))
    for (const lead of leads) {
      if (lead.status in byStatus) byStatus[lead.status] += 1
    }
    return byStatus
  }, [leads])

  return (
    <section aria-label="Lead summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      <SummaryCard
        label="Total leads"
        value={leads.length}
        active={!activeStatus}
        onClick={() => onSelectStatus('')}
        className="col-span-2 sm:col-span-1"
      />
      {LEAD_STATUSES.map((status) => (
        <SummaryCard
          key={status}
          label={status}
          value={counts[status]}
          dotClass={STATUS_STYLES[status].dot}
          active={activeStatus === status}
          onClick={() => onSelectStatus(activeStatus === status ? '' : status)}
        />
      ))}
    </section>
  )
}

function SummaryCard({ label, value, dotClass, active, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-xl border bg-white px-4 py-3 text-left shadow-xs transition hover:border-indigo-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
        active ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'
      } ${className}`}
    >
      <span className="flex items-center gap-2 text-sm text-slate-500">
        {dotClass && <span className={`size-2 rounded-full ${dotClass}`} aria-hidden="true" />}
        {label}
      </span>
      <span className="mt-1 block text-2xl font-semibold text-slate-900 tabular-nums">{value}</span>
    </button>
  )
}
