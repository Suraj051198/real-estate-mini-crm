import { describe, expect, it } from 'vitest'
import { EMPTY_LEAD_FORM, validateLead } from './validators'

const valid = {
  name: 'Test Lead',
  phone: '9876543210',
  email: 'test@example.com',
  project: 'Green Valley',
  budget: '4500000',
  source: 'Website',
  status: 'New',
}

describe('validateLead', () => {
  it('passes a complete, valid lead', () => {
    expect(validateLead(valid)).toEqual({})
  })

  it('requires every field', () => {
    const errors = validateLead({ ...EMPTY_LEAD_FORM, status: '' })
    expect(Object.keys(errors).sort()).toEqual(
      ['budget', 'email', 'name', 'phone', 'project', 'source', 'status'].sort(),
    )
  })

  it.each(['12345', '98765432100', '98765abcde', '98765 43210'])('rejects phone %s', (phone) => {
    expect(validateLead({ ...valid, phone }).phone).toMatch(/10-digit/)
  })

  it.each(['plainaddress', 'a@b', 'a @b.com', '@example.com'])('rejects email %s', (email) => {
    expect(validateLead({ ...valid, email }).email).toMatch(/valid email/)
  })

  it.each(['0', '-5', 'abc'])('rejects budget %s', (budget) => {
    expect(validateLead({ ...valid, budget }).budget).toMatch(/greater than 0/)
  })

  it('flags a duplicate phone number', () => {
    const existing = [{ id: 'L001', phone: '9876543210' }]
    expect(validateLead(valid, existing).phone).toMatch(/already exists/)
  })

  it('trims whitespace before checking', () => {
    expect(validateLead({ ...valid, name: '   ', phone: ' 9876543210 ' })).toEqual({
      name: 'Name is required',
    })
  })
})
