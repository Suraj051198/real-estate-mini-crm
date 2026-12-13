import { AuthProvider } from './context/AuthContext.jsx'
import { LeadsProvider } from './context/LeadsContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

/** All app-wide context providers, shared by main.jsx and the tests. */
export default function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <LeadsProvider>{children}</LeadsProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
