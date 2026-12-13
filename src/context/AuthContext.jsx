import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { DEMO_CREDENTIALS, STORAGE_KEYS } from '../constants'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.auth))
    return user?.email ? user : null
  } catch {
    return null
  }
}

/**
 * Demo auth: credentials are hardcoded (there is no backend), and the
 * "logged in" flag lives in localStorage so a page refresh keeps the session.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const login = useCallback((email, password) => {
    const isValid =
      email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password
    if (!isValid) return false

    const nextUser = { email: DEMO_CREDENTIALS.email, loggedInAt: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(nextUser))
    setUser(nextUser)
    return true
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.auth)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
