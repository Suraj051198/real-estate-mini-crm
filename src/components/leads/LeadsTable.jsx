import { Link } from 'react-router-dom'
import { formatBudget, formatDate } from '../../utils/format'
import StatusBadge from './StatusBadge'

const th = 'px-4 py-3 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase'
const td = 'px-4 py-3 text-sm whitespace-nowrap'

export default function LeadsTable({ leads }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className={th}>Name</th>
            <th scope="col" className={th}>Phone</th>
            <th scope="col" className={th}>Project</th>
            <th scope="col" className={`${th} text-right`}>Budget</th>
            <th scope="col" className={th}>Source</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={th}>Created</th>
            <th scope="col" className="px-4 py-3"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {leads.map((lead) => (
            <tr key={lead.id} className="hover:bg-slate-50">
              <td className={td}>
                <Link to={`/leads/${lead.id}`} className="font-medium text-slate-900 hover:text-indigo-600">
                  {lead.name}
                </Link>
                <div className="text-xs text-slate-500">{lead.email}</div>
              </td>
              <td className={`${td} text-slate-600 tabular-nums`}>{lead.phone}</td>
              <td className={`${td} text-slate-600`}>{lead.project}</td>
              <td className={`${td} text-right font-medium text-slate-900 tabular-nums`}>
                {formatBudget(lead.budget)}
              </td>
              <td className={`${td} text-slate-600`}>{lead.source}</td>
              <td className={td}>
                <StatusBadge status={lead.status} />
              </td>
              <td className={`${td} text-slate-500`}>{formatDate(lead.date)}</td>
              <td className={`${td} text-right`}>
                <Link
                  to={`/leads/${lead.id}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  aria-label={`View ${lead.name}`}
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
