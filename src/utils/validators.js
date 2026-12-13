export const PHONE_REGEX = /^\d{10}$/
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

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

/**
 * Validates the Add Lead form.
 * Returns an object like { phone: 'Enter a valid 10-digit phone number' }.
 * An empty object means the form is valid.
 */
export function validateLead(values, existingLeads = []) {
  const errors = {}

  const name = clean(values.name)
  if (!name) errors.name = 'Name is required'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters'

  const phone = clean(values.phone)
  if (!phone) errors.phone = 'Phone is required'
  else if (!PHONE_REGEX.test(phone)) errors.phone = 'Enter a valid 10-digit phone number'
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
  else if (!(Number(budget) > 0)) errors.budget = 'Budget must be greater than 0'

  return errors
}
