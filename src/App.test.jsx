import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from './constants'
import { loginAs, renderApp } from './test/renderApp'

// Recharts needs real layout (ResizeObserver, sizes) that jsdom doesn't have.
// The chart is covered by the browser check; here it is replaced with a stub.
vi.mock('./components/dashboard/LeadsChart', () => ({
  default: () => <div data-testid="leads-chart" />,
}))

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

describe('lead detail', () => {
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
    expect(textarea).toHaveValue('')
    expect(button).toBeDisabled()
  })
})
