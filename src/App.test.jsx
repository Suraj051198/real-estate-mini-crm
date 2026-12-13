import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from './constants'
import seedLeads from './data/leads.json'
import { loginAs, renderApp } from './test/renderApp'
import { exportLeadsToCsv } from './utils/exportCsv'

// Recharts needs real layout (ResizeObserver, sizes) that jsdom doesn't have.
// The chart is covered by the browser check; here it is replaced with a stub.
vi.mock('./components/dashboard/LeadsChart', () => ({
  default: () => <div data-testid="leads-chart" />,
}))

// The download itself (Blob, <a download>) is unit-tested in exportCsv.test.js;
// here we only check WHICH leads the dashboard hands to it.
vi.mock('./utils/exportCsv', async (importOriginal) => ({
  ...(await importOriginal()),
  exportLeadsToCsv: vi.fn(),
}))

// Helpers for the dashboard
const pager = () => screen.getByRole('navigation', { name: 'Pagination' })
const dataRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1) // skip header
const firstRowName = () => within(dataRows()[0]).getAllByRole('link')[0].textContent
const savedLeads = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.leads))

describe('login and protected routes', () => {
  it('sends a logged-out user to /login, then back to the page they asked for', async () => {
    const { user } = renderApp('/leads/L005')
    expect(screen.getByRole('heading', { name: 'Sign in to Mini CRM' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Email'), 'admin@hon.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password')

    await user.click(screen.getByRole('button', { name: 'Fill demo credentials' }))
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Vikram Singh' })).toBeInTheDocument()
  })

  it('shows required-field errors on an empty login', async () => {
    const { user } = renderApp('/login')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('logs out, protects the dashboard again and keeps the leads data', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Log out' }))

    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.auth)).toBeNull()
    expect(savedLeads()).toHaveLength(seedLeads.length)
  })
})

describe('auth stays in sync with localStorage', () => {
  it('logs this tab out when another tab logs out (storage event)', async () => {
    loginAs()
    renderApp('/')
    expect(await screen.findByRole('button', { name: 'Log out' })).toBeInTheDocument()

    localStorage.removeItem(STORAGE_KEYS.auth)
    fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEYS.auth }))

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('re-checks login when the page is restored from the back/forward cache (pageshow)', async () => {
    loginAs()
    renderApp('/leads/L002')
    expect(await screen.findByRole('heading', { name: 'Priya Patil' })).toBeInTheDocument()

    localStorage.removeItem(STORAGE_KEYS.auth)
    fireEvent(window, new Event('pageshow'))

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByText('Priya Patil')).not.toBeInTheDocument()
  })
})

describe('dashboard', () => {
  it('shows summary counts, the first page and "Showing 1–10 of 28"', async () => {
    loginAs()
    renderApp('/')
    const summary = await screen.findByRole('region', { name: 'Lead summary' })
    expect(within(summary).getByRole('button', { name: /^Total leads/ })).toHaveTextContent('28')
    expect(within(summary).getByRole('button', { name: /^Booked/ })).toHaveTextContent('4')
    expect(dataRows()).toHaveLength(10)
    expect(pager()).toHaveTextContent('Showing 1–10 of 28')
  })

  it('search narrows the list by name or phone (debounced)', async () => {
    loginAs()
    const { user } = renderApp('/')
    const search = await screen.findByLabelText('Search leads')

    await user.type(search, 'priya')
    await waitFor(() => expect(pager()).toHaveTextContent('Showing 1–1 of 1'))
    expect(firstRowName()).toBe('Priya Patil')

    await user.clear(search)
    await user.type(search, '98234 01567')
    await waitFor(() => expect(firstRowName()).toBe('Rahul Sharma'))
    expect(dataRows()).toHaveLength(1)
  })

  it('shows "No leads found" when nothing matches, and Clear filters restores the list', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.type(await screen.findByLabelText('Search leads'), 'zzz')
    expect(await screen.findByText('No leads found')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDisabled()

    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    await waitFor(() => expect(pager()).toHaveTextContent('Showing 1–10 of 28'))
  })

  it('combines status, source and project filters; summary counts stay on all leads', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.selectOptions(await screen.findByLabelText('Filter by status'), 'Booked')
    expect(pager()).toHaveTextContent('Showing 1–4 of 4')

    await user.selectOptions(screen.getByLabelText('Filter by source'), 'Referral')
    expect(dataRows()).toHaveLength(1)
    expect(firstRowName()).toBe('Aarti Salunkhe')

    await user.selectOptions(screen.getByLabelText('Filter by project'), 'Sunrise Towers')
    expect(screen.getByText('No leads found')).toBeInTheDocument()

    const summary = screen.getByRole('region', { name: 'Lead summary' })
    expect(within(summary).getByRole('button', { name: /^Total leads/ })).toHaveTextContent('28')
  })

  it('clicking a summary card filters by that status', async () => {
    loginAs()
    const { user } = renderApp('/')
    const summary = await screen.findByRole('region', { name: 'Lead summary' })
    await user.click(within(summary).getByRole('button', { name: /^Lost/ }))
    expect(pager()).toHaveTextContent('Showing 1–3 of 3')
    expect(screen.getByLabelText('Filter by status')).toHaveValue('Lost')
  })

  it('sorts by budget and by name', async () => {
    loginAs()
    const { user } = renderApp('/')
    const sort = await screen.findByLabelText('Sort leads')

    await user.selectOptions(sort, 'budget_desc')
    expect(firstRowName()).toBe('Karan Malhotra') // ₹2.5 Cr
    await user.selectOptions(sort, 'budget_asc')
    expect(firstRowName()).toBe('Ritu Chavan') // ₹32 L
    await user.selectOptions(sort, 'name_asc')
    expect(firstRowName()).toBe('Aarti Salunkhe')
  })

  it('paginates 10 per page and goes back to page 1 when a filter changes', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Next' }))
    expect(pager()).toHaveTextContent('Showing 11–20 of 28')
    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(pager()).toHaveTextContent('Showing 21–28 of 28')
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

    await user.selectOptions(screen.getByLabelText('Filter by status'), 'New')
    expect(pager()).toHaveTextContent('Showing 1–6 of 6')
  })

  it('exports every filtered lead (all pages, current sort) to CSV', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.selectOptions(await screen.findByLabelText('Filter by project'), 'Skyline Heights')
    await user.selectOptions(screen.getByLabelText('Sort leads'), 'name_asc')
    await user.click(screen.getByRole('button', { name: 'Export CSV' }))

    const expected = seedLeads
      .filter((lead) => lead.project === 'Skyline Heights')
      .map((lead) => lead.name)
      .sort((a, b) => a.localeCompare(b))
    const exported = exportLeadsToCsv.mock.lastCall[0].map((lead) => lead.name)
    expect(exported).toEqual(expected)
    expect(await screen.findByText(`Exported ${expected.length} leads to CSV`)).toBeInTheDocument()
  })

  it('resets to the seed data after confirming', async () => {
    loginAs()
    localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(seedLeads.slice(0, 2)))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { user } = renderApp('/')
    expect(await screen.findByRole('region', { name: 'Lead summary' })).toHaveTextContent('Total leads2')

    await user.click(screen.getByRole('button', { name: 'Reset demo data' }))
    expect(confirm).toHaveBeenCalled()
    expect(pager()).toHaveTextContent('Showing 1–10 of 28')
    expect(savedLeads()).toHaveLength(seedLeads.length)
    confirm.mockRestore()
  })
})

describe('add lead', () => {
  it('shows an error under each required field and focuses the first one', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Add lead' }))
    const dialog = screen.getByRole('dialog', { name: 'Add new lead' })
    await user.click(within(dialog).getByRole('button', { name: 'Save lead' }))

    for (const message of [
      'Name is required',
      'Phone is required',
      'Email is required',
      'Select a project',
      'Budget is required',
      'Select a lead source',
    ]) {
      expect(within(dialog).getByText(message)).toBeInTheDocument()
    }
    expect(within(dialog).getByLabelText('Full name')).toHaveFocus()
  })

  it('rejects a duplicate phone, then saves a valid lead at the top of the list', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Add lead' }))
    const dialog = screen.getByRole('dialog', { name: 'Add new lead' })
    const field = (label) => within(dialog).getByLabelText(label)

    await user.type(field('Full name'), 'Test Buyer')
    await user.type(field('Phone'), seedLeads[0].phone)
    await user.type(field('Email'), 'Test.Buyer@Example.com')
    await user.selectOptions(field('Project'), 'Green Valley')
    await user.type(field('Budget (₹)'), '5500000')
    await user.selectOptions(field('Lead source'), 'Website')
    expect(within(dialog).getByText('= ₹55 L')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Save lead' }))
    expect(within(dialog).getByText('A lead with this phone number already exists')).toBeInTheDocument()

    await user.clear(field('Phone'))
    await user.type(field('Phone'), '9000012345')
    await user.click(within(dialog).getByRole('button', { name: 'Save lead' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('Lead "Test Buyer" added')).toBeInTheDocument()
    expect(firstRowName()).toBe('Test Buyer')
    expect(savedLeads()[0]).toMatchObject({ name: 'Test Buyer', email: 'test.buyer@example.com', budget: 5500000 })
  })

  it('closes on Escape without saving', async () => {
    loginAs()
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Add lead' }))
    await user.type(screen.getByLabelText('Full name'), 'Not saved')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(savedLeads()).toHaveLength(seedLeads.length)
  })
})

describe('lead detail', () => {
  it('updates the status and saves it', async () => {
    loginAs()
    const { user } = renderApp('/leads/L001')
    await user.selectOptions(await screen.findByLabelText('Update status'), 'Site Visit')

    expect(await screen.findByText('Status changed to Site Visit')).toBeInTheDocument()
    expect(savedLeads().find((lead) => lead.id === 'L001').status).toBe('Site Visit')
  })

  it('keeps Add note disabled until the note has real text, then lists notes newest first', async () => {
    loginAs()
    const { user } = renderApp('/leads/L003')
    const button = await screen.findByRole('button', { name: 'Add note' })
    const textarea = screen.getByLabelText('Add a note')

    expect(button).toBeDisabled()
    await user.type(textarea, '   ')
    expect(button).toBeDisabled()

    await user.type(textarea, 'Asked for the 3 BHK price sheet')
    expect(button).toBeEnabled()
    await user.click(button)

    const notes = screen.getAllByRole('listitem').map((item) => item.textContent)
    expect(notes[0]).toContain('Asked for the 3 BHK price sheet')
    expect(notes).toHaveLength(3)
    expect(textarea).toHaveValue('')
    expect(button).toBeDisabled()
  })

  it('shows "Lead not found" for an unknown id', async () => {
    loginAs()
    renderApp('/leads/NOPE')
    expect(await screen.findByText('Lead not found')).toBeInTheDocument()
  })
})
