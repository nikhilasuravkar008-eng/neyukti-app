import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui'
import { SetupShell } from '../../components/setup/SetupShell'

// Stands in for step 2 until we build it.
export function SetupPlaceholder({ title }: { title: string }) {
  const navigate = useNavigate()
  return (
    <SetupShell step={2} title={title} onBack={() => navigate('/setup/start')}>
      <Card>This screen is not built yet.</Card>
    </SetupShell>
  )
}