// Single source of truth for every list in the app.
// Dropdowns, filters, summary cards and the chart all read from here,
// so adding a new status/source/project is a one-line change.

export const LEAD_STATUSES = ['New', 'Contacted', 'Site Visit', 'Negotiation', 'Booked', 'Lost']

export const LEAD_SOURCES = [
  'Website',
  'Facebook',
  'Instagram',
  'Google Ads',
  'Referral',
  'Walk-in',
  '99acres',
]

export const PROJECTS = [
  'Skyline Heights',
  'Green Valley',
  'Riverside Residency',
  'Sunrise Towers',
  'Palm Grove Villas',
]

// Tailwind classes per status (badge + summary card accent).
export const STATUS_STYLES = {
  New: { badge: 'bg-sky-50 text-sky-700 ring-sky-600/20', dot: 'bg-sky-500' },
  Contacted: { badge: 'bg-violet-50 text-violet-700 ring-violet-600/20', dot: 'bg-violet-500' },
  'Site Visit': { badge: 'bg-amber-50 text-amber-800 ring-amber-600/20', dot: 'bg-amber-500' },
  Negotiation: { badge: 'bg-orange-50 text-orange-700 ring-orange-600/20', dot: 'bg-orange-500' },
  Booked: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
  Lost: { badge: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
}

export const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'budget_desc', label: 'Budget: high to low' },
  { value: 'budget_asc', label: 'Budget: low to high' },
  { value: 'name_asc', label: 'Name A–Z' },
]

export const DEFAULT_SORT = 'date_desc'
export const PAGE_SIZE = 10
export const SEARCH_DEBOUNCE_MS = 300

export const STORAGE_KEYS = {
  leads: 'hon_crm_leads',
  auth: 'hon_crm_auth',
}

// Demo-only: hardcoded on purpose (no backend). Shown on the login page.
export const DEMO_CREDENTIALS = {
  email: 'admin@hon.com',
  password: 'admin123',
}
