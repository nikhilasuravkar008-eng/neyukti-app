import clsx from 'clsx'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-navy-900 text-white hover:bg-navy-800 disabled:bg-line disabled:text-muted',
  secondary: 'border border-line bg-white text-ink hover:border-brand hover:bg-brand-50',
  danger: 'border border-err/30 bg-white text-err hover:bg-err/5',
  ghost: 'text-brand-700 hover:bg-brand-50',
}

export function Button({ variant = 'primary', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={clsx('inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed', VARIANTS[variant], className)}
      {...p}
    />
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('rounded-xl border border-line bg-white p-4 shadow-sm', className)}>{children}</div>
}

type Tone = 'ok' | 'warn' | 'err' | 'info' | 'neutral'
const TONES: Record<Tone, string> = {
  ok: 'bg-ok/10 text-ok', warn: 'bg-warn/10 text-warn', err: 'bg-err/10 text-err',
  info: 'bg-brand-50 text-brand-700', neutral: 'bg-navy-50 text-navy-900',
}

export function Pill({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={clsx('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', TONES[tone])}>{children}</span>
}

export function Banner({ tone = 'info', children }: { tone?: Exclude<Tone, 'neutral'>; children: ReactNode }) {
  return (
    <div role={tone === 'err' ? 'alert' : 'status'} className={clsx('rounded-lg border px-3 py-2.5 text-sm', TONES[tone], 'border-current/20')}>
      {children}
    </div>
  )
}
