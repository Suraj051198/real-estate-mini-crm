import { describe, expect, it } from 'vitest'
import { escapeCsvValue, getCsvFileName, leadsToCsv } from './exportCsv'

describe('escapeCsvValue', () => {
  it.each([
    ['plain', 'plain'],
    ['Pune, MH', '"Pune, MH"'],
    ['He said "yes"', '"He said ""yes"""'],
    ['line one\nline two', '"line one\nline two"'],
    [4500000, '4500000'],
    [null, ''],
    [undefined, ''],
  ])('%j -> %j', (input, expected) => {
    expect(escapeCsvValue(input)).toBe(expected)
  })
})

describe('leadsToCsv', () => {
  const lead = {
    name: 'Kavya Nair',
    phone: '9867054321',
    email: 'kavya.nair@example.com',
    project: 'Skyline Heights',
    budget: 11500000,
    source: 'Instagram',
    status: 'Negotiation',
    date: '2026-11-15T10:00:00.000Z',
    notes: [
      { text: 'Sent price sheet, "final offer"' },
      { text: 'Follow up Monday' },
    ],
  }

  it('writes a header row and one escaped row per lead', () => {
    const [header, row, ...rest] = leadsToCsv([lead]).split('\r\n')
    expect(header).toBe('Name,Phone,Email,Project,Budget (INR),Source,Status,Created On,Notes')
    expect(row).toBe(
      'Kavya Nair,9867054321,kavya.nair@example.com,Skyline Heights,11500000,Instagram,Negotiation,2026-11-15,' +
        '"Sent price sheet, ""final offer"" | Follow up Monday"',
    )
    expect(rest).toEqual([])
  })

  it('returns only the header for an empty list', () => {
    expect(leadsToCsv([]).split('\r\n')).toHaveLength(1)
  })
})

describe('getCsvFileName', () => {
  it('uses the leads_YYYY-MM-DD.csv pattern', () => {
    expect(getCsvFileName(new Date(2026, 11, 15))).toBe('leads_2026-12-15.csv')
  })
})

describe('formula injection', () => {
  // Excel/Sheets run a cell starting with = + - @ as a formula; a leading ' makes it plain text.
  it.each([
    ['=SUM(A1:A9)', "'=SUM(A1:A9)"],
    ['+91 98765 43210', "'+91 98765 43210"],
    ['-5% discount asked', "'-5% discount asked"],
    ['@channel', "'@channel"],
    ['\tTabbed', "'\tTabbed"],
  ])('neutralises %j', (input, expected) => {
    expect(escapeCsvValue(input)).toBe(expected)
  })

  it('still quotes and doubles quotes after neutralising', () => {
    expect(escapeCsvValue('=HYPERLINK("http://x.test","click")')).toBe(
      '"\'=HYPERLINK(""http://x.test"",""click"")"',
    )
  })

  it('leaves numbers and normal text alone', () => {
    expect(escapeCsvValue(-5)).toBe('-5')
    expect(escapeCsvValue('Rahul Sharma')).toBe('Rahul Sharma')
    expect(escapeCsvValue('Booked unit GV-1204')).toBe('Booked unit GV-1204')
  })
})
