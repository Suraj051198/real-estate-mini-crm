// Indian mobile numbers: 10 digits, first digit 6, 7, 8 or 9.
export const PHONE_REGEX = /^[6-9]\d{9}$/
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Budget is whole rupees, digits only (rejects "1e20", "12.5", "-5").
export const BUDGET_REGEX = /^\d+$/
export const MAX_BUDGET = 1e10 // ₹1,000 Cr

export const EMPTY_LEAD_FORM = {
  name: '',
  phone: '',
  email: '',
  project: '',
  budget: '',
  source: '',
  status: 'New',
}

const clean = (value) => String(value ?? '').trim()

/** True when the budget field holds a usable amount (used for the live "= ₹45 L" hint). */
export const isValidBudget = (value) => {
  const budget = clean(value)
  return BUDGET_REGEX.test(budget) && Number(budget) > 0 && Number(budget) <= MAX_BUDGET
}

/**
 * Validates the Add Lead form.
 * Returns an object like { phone: 'Enter a valid 10-digit mobile number' }.
 * An empty object means the form is valid.
 */
export function validateLead(values, existingLeads = []) {
  const errors = {}

  const name = clean(values.name)
  if (!name) errors.name = 'Name is required'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters'

  const phone = clean(values.phone)
  if (!phone) errors.phone = 'Phone is required'
  else if (!PHONE_REGEX.test(phone))
    errors.phone = 'Enter a valid 10-digit mobile number (starts with 6–9)'
  else if (existingLeads.some((lead) => lead.phone === phone))
    errors.phone = 'A lead with this phone number already exists'

  const email = clean(values.email)
  if (!email) errors.email = 'Email is required'
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address'

  if (!clean(values.project)) errors.project = 'Select a project'
  if (!clean(values.source)) errors.source = 'Select a lead source'
  if (!clean(values.status)) errors.status = 'Select a status'

  const budget = clean(values.budget)
  if (!budget) errors.budget = 'Budget is required'
  else if (!BUDGET_REGEX.test(budget)) errors.budget = 'Enter the amount in whole rupees (digits only)'
  else if (Number(budget) <= 0) errors.budget = 'Budget must be greater than 0'
  else if (Number(budget) > MAX_BUDGET) errors.budget = 'Budget looks too high (max ₹1,000 Cr)'

  return errors
}
