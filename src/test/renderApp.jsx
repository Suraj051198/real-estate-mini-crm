import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import AppProviders from '../AppProviders'
import { DEMO_CREDENTIALS, STORAGE_KEYS } from '../constants'

/** Pretend the user already logged in (what AuthContext stores on login). */
export function loginAs(email = DEMO_CREDENTIALS.email) {
  localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify({ email, loggedInAt: new Date().toISOString() }))
}

/** Render the whole app (routes + providers) at a given URL. */
export function renderApp(path = '/') {
  const user = userEvent.setup()
  const utils = render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProviders>
        <App />
      </AppProviders>
    </MemoryRouter>,
  )
  return { user, ...utils }
}
