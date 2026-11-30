import { Card } from '../../components/ui'

export function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-navy-900">{title}</h1>
      <Card>This screen is not built yet.</Card>
    </div>
  )
}
