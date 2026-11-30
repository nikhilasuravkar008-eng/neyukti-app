import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import logo from '../../assets/neyukti-logo.png'
import { api } from '../../lib/api'
import { ROUND1_MINUTES } from '../../lib/config'
import { Banner, Button, Card } from '../../components/ui'
import { Dialog } from '../../components/ui/Dialog'
import { CompanyMark } from '../../components/CompanyMark'

const HOW_IT_WORKS = [
  ['Create your profile', 'Upload a resume or fill it in yourself. About 2 minutes.'],
  ['Discover and swipe', 'Every role shows what fits and what is missing.'],
  ['Round 1 from home', `One AI interview, about ${ROUND1_MINUTES} minutes, whenever suits you. No scheduling.`],
  ['Pick your own slots', 'Later rounds are with real managers. You choose the time.'],
  ['Track every round', 'Plain-language status at each step, and a decision either way.'],
]

const CONTROL = [
  'Block your current employer; they never see you.',
  'Nothing is sent to a company until you apply.',
  'AI helps HR read round 1. People make every decision.',
]

export function Welcome() {
  const navigate = useNavigate()
  const [browseOpen, setBrowseOpen] = useState(false)
  const rolesQ = useQuery({ queryKey: ['open-roles'], queryFn: api.getOpenRoles })

  const roles = rolesQ.data ?? []
  const companies = [...new Map(roles.map((r) => [r.company.id, r.company] as const)).values()]
  const num = (n: number) => (rolesQ.isSuccess ? String(n) : '–')
  const signUp = () => navigate('/signup')

  const stats = [
    [num(roles.length), 'open roles'],
    [num(companies.length), 'companies hiring'],
    [`~${ROUND1_MINUTES}`, 'min round 1'],
  ]

  return (
    <div>
      <div className="h-1 bg-brand-gradient" aria-hidden="true" />
      <div className="mx-auto max-w-2xl px-4 pb-44 pt-6 lg:max-w-6xl lg:px-8 lg:pb-16 lg:pt-12">
        <img src={logo} alt="Neyukti" className="h-10 w-auto" />

        <div className="mt-8 flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:gap-14">
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium text-brand-700">For pharma field sales</p>
              <h1 className="text-3xl font-semibold leading-tight text-navy-900 lg:text-5xl">Your next pharma role, matched to you</h1>
              <p className="max-w-prose text-muted">
                See how well you fit every role before you apply, take round 1 from home, and follow every round in plain words. No forwarding CVs, no chasing HR.
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-navy-800 text-white">
              {stats.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse gap-1 bg-navy-900 p-4">
                  <dt className="text-xs text-navy-100">{label}</dt>
                  <dd className="text-2xl font-semibold">{value}</dd>
                </div>
              ))}
            </dl>

            {/* Fixed to the bottom on mobile and tablet, inline on laptop. */}
            <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-line bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:flex-row lg:border-0 lg:bg-transparent lg:p-0">
              <Button className="w-full lg:w-auto lg:px-6" onClick={signUp}>Create free account</Button>
              <Button variant="secondary" className="w-full lg:w-auto lg:px-6" onClick={signUp}>I already have an account</Button>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <Card>
              <h2 className="font-semibold text-navy-900">How it works</h2>
              <ol className="mt-3 flex flex-col gap-3">
                {HOW_IT_WORKS.map(([title, text], i) => (
                  <li key={title} className="flex gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-white">{i + 1}</span>
                    <span>
                      <b className="block text-sm">{title}</b>
                      <span className="text-sm text-muted">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-navy-900">Hiring now</h2>
                <Button variant="ghost" disabled={!rolesQ.isSuccess} onClick={() => setBrowseOpen(true)}>Browse open roles first</Button>
              </div>
              <div className="mt-3">
                {rolesQ.isLoading && <p className="text-sm text-muted">Loading companies…</p>}
                {rolesQ.isError && (
                  <Banner tone="err">
                    We could not load open roles.{' '}
                    <button className="font-medium underline" onClick={() => rolesQ.refetch()}>Try again</button>
                  </Banner>
                )}
                {rolesQ.isSuccess && (
                  <ul className="flex flex-wrap gap-2">
                    {companies.map((c) => (
                      <li key={c.id} className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm">
                        <CompanyMark name={c.name} logoUrl={c.logoUrl} size={28} />
                        {c.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>

            <div className="rounded-xl bg-navy-50 p-4">
              <h2 className="text-sm font-semibold text-navy-900">You stay in control</h2>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-muted">
                {CONTROL.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <Dialog open={browseOpen} onClose={() => setBrowseOpen(false)} title="Open roles right now">
        <ul className="divide-y divide-line">
          {roles.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium">{r.title}</p>
                <p className="text-sm text-muted">{r.company.name} · {r.city} · {r.salary}</p>
              </div>
              <span className="shrink-0 text-xs text-muted">{r.minYears}–{r.maxYears} yrs</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">Create an account to see how well you match each one.</p>
        <Button className="mt-4 w-full" onClick={signUp}>Create free account</Button>
      </Dialog>
    </div>
  )
}