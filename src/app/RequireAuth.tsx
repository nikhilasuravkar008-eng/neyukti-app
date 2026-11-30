import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '../lib/session'

// Signed-out visitors go back to Welcome.
export function RequireAuth() {
  const signedIn = useSession((s) => s.signedIn)
  return signedIn ? <Outlet /> : <Navigate to="/welcome" replace />
}