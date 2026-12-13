import { describe, expect, it } from 'vitest'
import { EMPTY_LEAD_FORM, MAX_BUDGET, validateLead } from './validators'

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

  describe('phone (Indian mobile: 10 digits, starts with 6-9)', () => {
    it.each(['6123456789', '7012345678', '8012345678', '9876543210'])('accepts %s', (phone) => {
      expect(validateLead({ ...valid, phone }).phone).toBeUndefined()
    })

    it.each([
      '912345678', // 9 digits
      '91234567801', // 11 digits
      '0000000000',
      '5123456789', // starts with 5
      '+919123456780',
      '98765 43210',
      '98765abcde',
    ])('rejects %s', (phone) => {
      expect(validateLead({ ...valid, phone }).phone).toMatch(/10-digit mobile/)
    })

    it('flags a duplicate phone number', () => {
      const existing = [{ id: 'L001', phone: '9876543210' }]
      expect(validateLead(valid, existing).phone).toMatch(/already exists/)
    })
  })

  it.each(['plainaddress', 'a@b', 'a @b.com', 'a b@c.com', '@example.com'])('rejects email %s', (email) => {
    expect(validateLead({ ...valid, email }).email).toMatch(/valid email/)
  })

  describe('budget', () => {
    it.each(['1e20', '12.5', '-5', 'abc', '4,500,000'])('rejects non-digit amount %s', (budget) => {
      expect(validateLead({ ...valid, budget }).budget).toMatch(/whole rupees/)
    })

    it.each(['0', '000'])('rejects zero (%s)', (budget) => {
      expect(validateLead({ ...valid, budget }).budget).toMatch(/greater than 0/)
    })

    it('rejects amounts above the limit', () => {
      expect(validateLead({ ...valid, budget: String(MAX_BUDGET + 1) }).budget).toMatch(/too high/)
      expect(validateLead({ ...valid, budget: String(MAX_BUDGET) }).budget).toBeUndefined()
    })
  })

  it('trims whitespace before checking', () => {
    expect(validateLead({ ...valid, name: '   ', phone: ' 9876543210 ' })).toEqual({
      name: 'Name is required',
    })
  })
})
