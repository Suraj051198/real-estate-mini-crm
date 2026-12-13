import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/**
 * Layout route guard. Logged in -> render the child routes (<Outlet />).
 * Not logged in -> redirect to /login, remembering where the user wanted to go
 * so Login can send them back there afterwards.
 */
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}
