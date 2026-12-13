const pad = (n) => String(n).padStart(2, '0')

// 45.00 -> "45", 2.10 -> "2.1"
const trimDecimals = (n) => String(Number(n.toFixed(2)))

/** 4500000 -> "₹45 L", 21000000 -> "₹2.1 Cr", 75000 -> "₹75,000" */
export function formatBudget(amount) {
  const n = Number(amount)
  if (!Number.isFinite(n)) return '—'
  if (n >= 1e7) return `₹${trimDecimals(n / 1e7)} Cr`
  if (n >= 1e5) return `₹${trimDecimals(n / 1e5)} L`
  return `₹${n.toLocaleString('en-IN')}`
}

/** "2026-12-12T11:30:00Z" -> "12 Dec 2026" */
export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/** "2026-12-12T11:30:00Z" -> "12 Dec 2026, 5:00 pm" */
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** Local calendar date as YYYY-MM-DD (used in the CSV file name). */
export function toDateStamp(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
