import { Link } from 'react-router-dom'
import { formatBudget, formatDate } from '../../utils/format'
import StatusBadge from './StatusBadge'

// Mobile replacement for a table row (shown below the md breakpoint).
export default function LeadCard({ lead }) {
  return (
    <Link
      to={`/leads/${lead.id}`}
      className="block px-4 py-4 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{lead.name}</p>
          <p className="text-sm text-slate-500 tabular-nums">{lead.phone}</p>
        </div>
        <StatusBadge status={lead.status} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <dt className="sr-only">Project</dt>
        <dd className="truncate text-slate-600">{lead.project}</dd>
        <dt className="sr-only">Budget</dt>
        <dd className="text-right font-medium text-slate-900 tabular-nums">{formatBudget(lead.budget)}</dd>
        <dt className="sr-only">Source</dt>
        <dd className="text-slate-500">{lead.source}</dd>
        <dt className="sr-only">Created</dt>
        <dd className="text-right text-slate-500">{formatDate(lead.date)}</dd>
      </dl>
    </Link>
  )
}
