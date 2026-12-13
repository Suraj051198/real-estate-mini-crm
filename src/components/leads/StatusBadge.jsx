import { STATUS_STYLES } from '../../constants'

const FALLBACK = 'bg-slate-50 text-slate-600 ring-slate-500/20'

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${STATUS_STYLES[status]?.badge ?? FALLBACK}`}
    >
      {status}
    </span>
  )
}
