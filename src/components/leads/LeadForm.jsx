import { useState } from 'react'
import { LEAD_SOURCES, LEAD_STATUSES, PROJECTS } from '../../constants'
import { formatBudget } from '../../utils/format'
import { EMPTY_LEAD_FORM, isValidBudget, validateLead } from '../../utils/validators'
import Button from '../common/Button'
import Input from '../common/Input'
import Select from '../common/Select'

// Visual order of the fields, used to focus the first invalid one.
const FIELD_ORDER = ['name', 'phone', 'email', 'project', 'budget', 'source', 'status']

export default function LeadForm({ existingLeads, onSubmit, onCancel }) {
  const [values, setValues] = useState(EMPTY_LEAD_FORM)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    const next = { ...values, [name]: value }
    setValues(next)
    // After the first submit attempt, re-validate live so errors clear as they're fixed.
    if (submitted) setErrors(validateLead(next, existingLeads))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
    const found = validateLead(values, existingLeads)
    setErrors(found)

    const firstInvalid = FIELD_ORDER.find((field) => found[field])
    if (firstInvalid) {
      event.currentTarget.elements[firstInvalid]?.focus()
      return
    }
    onSubmit(values)
  }

  const budgetHint = isValidBudget(values.budget)
    ? `= ${formatBudget(values.budget)}`
    : 'Whole rupees, e.g. 4500000 for ₹45 L'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="off"
          autoFocus
        />
        <Input
          label="Phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="10-digit mobile number"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="name@example.com"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          className="sm:col-span-2"
        />
        <Select
          label="Project"
          name="project"
          placeholder="Select project"
          options={PROJECTS}
          value={values.project}
          onChange={handleChange}
          error={errors.project}
        />
        <Input
          label="Budget (₹)"
          name="budget"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          value={values.budget}
          onChange={handleChange}
          error={errors.budget}
          hint={budgetHint}
        />
        <Select
          label="Lead source"
          name="source"
          placeholder="Select source"
          options={LEAD_SOURCES}
          value={values.source}
          onChange={handleChange}
          error={errors.source}
        />
        <Select
          label="Status"
          name="status"
          options={LEAD_STATUSES}
          value={values.status}
          onChange={handleChange}
          error={errors.status}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save lead</Button>
      </div>
    </form>
  )
}
