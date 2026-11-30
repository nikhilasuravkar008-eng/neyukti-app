import { Navigate, Outlet } from 'react-router-dom'
import { routeForStage, stageRank, useSetup, type SetupStage } from '../lib/setup'

// Wrap a set-up screen with this. Later steps than the candidate has reached send them back to where they are.
export function SetupGuard({ step }: { step: SetupStage }) {
  const stage = useSetup((s) => s.stage)
  const path = useSetup((s) => s.path)
  if (stage === 'approved') return <Navigate to="/candidate/home" replace />
  if (stageRank(step) > stageRank(stage)) return <Navigate to={routeForStage(stage, path)} replace />
  return <Outlet />
}

// /setup on its own goes to the right step.
export function SetupRedirect() {
  const stage = useSetup((s) => s.stage)
  const path = useSetup((s) => s.path)
  return <Navigate to={routeForStage(stage, path)} replace />
}