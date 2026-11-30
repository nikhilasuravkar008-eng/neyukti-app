import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui'
import { SetupShell } from '../../components/setup/SetupShell'
import { routeForStage, useSetup } from '../../lib/setup'

// Stands in for a set-up step until we build it. back="profile" goes to step 2 on whichever path was chosen.
export function SetupPlaceholder({ title, step, back }: { title: string; step: 1 | 2 | 3 | 4; back: string }) {
  const navigate = useNavigate()
  const path = useSetup((s) => s.path)
  const target = back === 'profile' ? routeForStage('profile', path) : back
  return (
    <SetupShell step={step} title={title} onBack={() => navigate(target)}>
      <Card>This screen is not built yet.</Card>
    </SetupShell>
  )
}