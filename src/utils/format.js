const pad = (n) => String(n).padStart(2, '0')

// Round to 2 decimals: 45 -> 45, 62.5 -> 62.5, 99.99999 -> 100
const round2 = (n) => Math.round(n * 100) / 100

/** 4500000 -> "₹45 L", 21000000 -> "₹2.1 Cr", 75000 -> "₹75,000" */
export function formatBudget(amount) {
  const n = Number(amount)
  if (!Number.isFinite(n)) return '—'
  if (n < 1e5) return `₹${n.toLocaleString('en-IN')}`

  // Round first, then pick the unit: 99,99,999 rounds to 100 L, which must read "₹1 Cr".
  const lakhs = round2(n / 1e5)
  return lakhs >= 100 ? `₹${round2(n / 1e7)} Cr` : `₹${lakhs} L`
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
