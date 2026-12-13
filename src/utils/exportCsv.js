import { toDateStamp } from './format'

const COLUMNS = [
  { header: 'Name', value: (lead) => lead.name },
  { header: 'Phone', value: (lead) => lead.phone },
  { header: 'Email', value: (lead) => lead.email },
  { header: 'Project', value: (lead) => lead.project },
  { header: 'Budget (INR)', value: (lead) => lead.budget },
  { header: 'Source', value: (lead) => lead.source },
  { header: 'Status', value: (lead) => lead.status },
  { header: 'Created On', value: (lead) => toDateStamp(new Date(lead.date)) },
  { header: 'Notes', value: (lead) => lead.notes.map((note) => note.text).join(' | ') },
]

// Spreadsheet apps treat a cell starting with = + - @ (or tab / carriage return)
// as a formula, so a lead named "=HYPERLINK(...)" could run when the CSV is opened.
const FORMULA_START = /^[=+\-@\t\r]/

/**
 * 1. Formula injection (OWASP): prefix risky text with ' so it shows as plain text.
 * 2. RFC 4180 escaping: if a value contains a comma, double quote or line break,
 *    wrap it in double quotes and double any quotes inside it.
 *      Hello, "world"  ->  "Hello, ""world"""
 */
export function escapeCsvValue(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (typeof value === 'string' && FORMULA_START.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function leadsToCsv(leads) {
  const header = COLUMNS.map((column) => column.header)
  const rows = leads.map((lead) => COLUMNS.map((column) => column.value(lead)))
  return [header, ...rows].map((row) => row.map(escapeCsvValue).join(',')).join('\r\n')
}

export function getCsvFileName(date = new Date()) {
  return `leads_${toDateStamp(date)}.csv`
}

/** Builds the CSV in memory and triggers a browser download. */
export function exportLeadsToCsv(leads) {
  // The BOM (\uFEFF) makes Excel read the file as UTF-8 (₹, accented names).
  const blob = new Blob(['\uFEFF', leadsToCsv(leads)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = getCsvFileName()
  document.body.appendChild(link)
  link.click()
  link.remove()

  // Give the browser a moment to start the download before freeing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
