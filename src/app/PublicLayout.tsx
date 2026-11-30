import { Outlet } from 'react-router-dom'

// Pages before sign-in: no tab bar or sidebar.
export function PublicLayout() {
  return (
    <div className="min-h-dvh bg-page">
      <Outlet />
    </div>
  )
}