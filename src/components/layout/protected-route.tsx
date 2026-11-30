
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '@/store'

/** Everything inside needs a signed-in admin. */
export function ProtectedRoute() {
  const { auth, hydrated } = useStore()
  const location = useLocation()

  if (!hydrated) return null

  if (!auth) {
    const from = `${location.pathname}${location.search}`
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <Outlet />
}

/** Only root admins can access routes nested inside this component. */
export function RootRoute() {
  const { admin } = useStore()

  if (!admin?.is_root) return <Navigate to="/" replace />

  return <Outlet />
}
