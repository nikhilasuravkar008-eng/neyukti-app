import { Navigate, Outlet } from 'react-router-dom'
import { routeForStage, useSetup } from '../lib/setup'

// The tab screens open only after the profile is approved.
export function RequireApproved() {
  const stage = useSetup((s) => s.stage)
  const path = useSetup((s) => s.path)
  return stage === 'approved' ? <Outlet /> : <Navigate to={routeForStage(stage, path)} replace />
}