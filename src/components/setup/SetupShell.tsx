import clsx from 'clsx'
import type { ReactNode } from 'react'

const LABELS = ['Start', 'Profile', 'Key details', 'Review']

function StepDots({ step }: { step: number }) {
  return (
    <div>
      <div role="img" aria-label={`Step ${step} of 4`} className="flex gap-1.5">
        {LABELS.map((l, i) => (
          <span key={l} className={clsx('h-1.5 flex-1 rounded-full', i < step - 1 ? 'bg-brand' : i === step - 1 ? 'bg-navy-900' : 'bg-line')} />
        ))}
      </div>
      <ol aria-hidden="true" className="mt-1.5 flex justify-between text-xs">
        {LABELS.map((l, i) => (
          <li key={l} className={i < step ? 'font-medium text-brand-700' : 'text-muted'}>{i + 1} · {l}</li>
        ))}
      </ol>
    </div>
  )
}

// Shared frame for the four set-up steps: back arrow, "Step N of 4", step dots, and a footer that sticks to the bottom on mobile.
export function SetupShell({ step, title, onBack, backLabel = 'Back', children, footer }: { step: 1 | 2 | 3 | 4; title: string; onBack: () => void; backLabel?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="flex items-center gap-2 px-2 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button type="button" onClick={onBack} aria-label={backLabel} className="grid size-11 shrink-0 place-items-center rounded-lg text-2xl text-navy-900 hover:bg-navy-50">‹</button>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Step {step} of 4</p>
          <h1 className="truncate text-lg font-semibold text-navy-900">{title}</h1>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-40 pt-2 sm:pb-8">
        <StepDots step={step} />
        {children}
      </main>

      {footer && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white sm:static sm:border-0 sm:bg-transparent">
          <div className="mx-auto flex max-w-md flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
        </div>
      )}
    </div>
  )
}