import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from './index'

// Uses the browser's native <dialog>: focus trapping, Esc to close and the backdrop come built in.
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-line bg-white p-0 text-ink shadow-xl backdrop:bg-navy-900/40"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
        <h2 id="dialog-title" className="text-lg font-semibold text-navy-900">{title}</h2>
        <Button variant="ghost" onClick={onClose}>Close</Button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-4">{children}</div>
    </dialog>
  )
}