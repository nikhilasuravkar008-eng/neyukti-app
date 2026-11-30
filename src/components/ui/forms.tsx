import clsx from 'clsx'
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

export function Field({ id, label, hint, error, required, children }: { id: string; label: string; hint?: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="text-err"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-err">{error}</p>}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  ({ invalid, className, ...p }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={clsx(
        'min-h-11 w-full rounded-lg border bg-white px-3 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 read-only:bg-page read-only:text-muted',
        invalid ? 'border-err' : 'border-muted/70',
        className,
      )}
      {...p}
    />
  ),
)

export function SegmentedControl<T extends string>({ label, value, onChange, options, disabled }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; disabled?: boolean }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col overflow-hidden rounded-lg border border-muted/70 bg-white">
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
          className={clsx(
            'min-h-11 text-sm font-medium transition-colors disabled:cursor-not-allowed',
            i > 0 && 'border-l border-muted/70',
            value === o.value ? 'bg-navy-900 text-white' : 'text-ink hover:bg-navy-50',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { children: ReactNode }>(
  ({ children, ...p }, ref) => (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input ref={ref} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-navy-900" {...p} />
      <span>{children}</span>
    </label>
  ),
)