import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { KEY_DETAILS_LABEL, SAMPLE_KEY_DETAILS, keyDetailsErrors, seedFromManual, type KeyDetails as Details, type KeyDetailsField } from '../../lib/keyDetails'
import { useProfile } from '../../lib/profile'
import { routeForStage, useSetup } from '../../lib/setup'
import { Banner, Button, Card, Pill } from '../../components/ui'
import { ChipGroup, Input } from '../../components/ui/forms'
import { SetupShell } from '../../components/setup/SetupShell'


function KDField({ id, prefilled, hint, error, children }: { id: KeyDetailsField; prefilled: boolean; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div role="group" aria-labelledby={`kd-${id}-label`} className="flex flex-col gap-2">
      <span id={`kd-${id}-label`} className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
        <span>{KEY_DETAILS_LABEL[id]} <span className="text-err">*</span></span>
        {prefilled && <Pill tone="info">Prefilled</Pill>}
      </span>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p role="alert" className="text-xs text-err">{error}</p>}
    </div>
  )
}

function AddOwn({ placeholder, onAdd }: { placeholder: string; onAdd: (v: string) => void }) {
  const [text, setText] = useState('')
  const add = () => {
    onAdd(text)
    setText('')
  }
  return (
    <div className="flex gap-2">
      <Input
        aria-label={placeholder}
        placeholder={`${placeholder}…`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            add()
          }
        }}
      />
      <Button type="button" variant="secondary" onClick={add}>Add</Button>
    </div>
  )
}

export function KeyDetails() {
  const navigate = useNavigate()
  const manual = useProfile((s) => s.manual)
  const saved = useProfile((s) => s.keyDetails)
  const savedPrefilled = useProfile((s) => s.prefilled)
  const setKeyDetails = useProfile((s) => s.setKeyDetails)
  const syncKeyDetails = useProfile((s) => s.syncKeyDetails)
  const path = useSetup((s) => s.path)
  const reachStage = useSetup((s) => s.reachStage)
  const optionsQ = useQuery({ queryKey: ['profile-options'], queryFn: api.getProfileOptions, staleTime: Infinity })
  const options = optionsQ.data

  // First visit fills in what we know. After that, what the candidate typed always wins.
  const [seed] = useState(() => (saved ? { values: saved, prefilled: savedPrefilled } : seedFromManual(manual)))
  const [b, setB] = useState<Details>(seed.values)
  const prefilled = seed.prefilled
  const [touched, setTouched] = useState<Partial<Record<KeyDetailsField, boolean>>>({})

  // Save as they type, so a refresh resumes here.
  useEffect(() => {
    setKeyDetails(b, prefilled)
  }, [b, prefilled, setKeyDetails])

  const errors = keyDetailsErrors(b)
  const n = Object.keys(errors).length
  const err = (k: KeyDetailsField) => (touched[k] ? errors[k] : undefined)
  const touch = (k: KeyDetailsField) => setTouched((t) => ({ ...t, [k]: true }))
  const set = <K extends keyof Details>(k: K, v: Details[K], field: KeyDetailsField) => {
    setB((x) => ({ ...x, [k]: v }))
    touch(field)
  }

  const stepYears = (d: number) => {
    const next = Math.min(45, Math.max(0, (parseInt(b.years, 10) || 0) + d))
    set('years', String(next), 'years')
  }

  const addOwn = (k: 'desig' | 'roles' | 'locs', raw: string, list: string[]) => {
    const v = raw.trim()
    if (!v) return
    const current = k === 'desig' ? [b.desig] : b[k]
    const pick = [...list, ...current].find((o) => o && o.toLowerCase() === v.toLowerCase()) ?? v
    if (k === 'desig') set('desig', pick, 'desig')
    else if (!b[k].includes(pick)) set(k, [...b[k], pick], k)
  }

  const onContinue = () => {
    if (n > 0) return
    setKeyDetails({ ...b, years: String(Number(b.years)) }, prefilled)
    syncKeyDetails() // update the profile with what was typed here
    reachStage('review')
    navigate('/setup/review')
  }

  const fillSample = () => {
    setB(SAMPLE_KEY_DETAILS)
    setTouched({ name: true, location: true, years: true, desig: true, roles: true, locs: true, ctc: true })
  }

  const shownPrefill = prefilled.filter((k) => ['name', 'location', 'years', 'desig'].includes(k)).length
  const source = path === 'manual' ? 'what you entered' : 'your resume'
  const loading = <p className="text-sm text-muted">Loading options…</p>

  return (
    <SetupShell
      step={3}
      title="Key details"
      onBack={() => navigate(routeForStage('profile', path))}
      footer={
        <>
          {n > 0 && <p className="text-center text-xs text-muted">Fill in the {n} required field{n === 1 ? '' : 's'} to continue</p>}
          <Button disabled={n > 0} onClick={onContinue}>Continue</Button>
        </>
      }
    >
      <p className="text-sm text-ink">
        {shownPrefill > 0 ? (
          <>Tell us what you’re looking for. We also filled in {shownPrefill} detail{shownPrefill === 1 ? '' : 's'} from {source} <Pill tone="info">Prefilled</Pill>; check them below.</>
        ) : (
          'Tell us about yourself and what you are looking for.'
        )}
      </p>
      <p className="text-xs text-muted">Recruiters see this only after you approve your profile. Your expected package is shared only when you apply.</p>

      {import.meta.env.DEV && (
        <Button type="button" variant="ghost" className="self-start" onClick={fillSample}>Fill with sample</Button>
      )}

      {optionsQ.isError && (
        <Banner tone="err">
          We could not load the lists.{' '}
          <button type="button" className="font-medium underline" onClick={() => optionsQ.refetch()}>Try again</button>
        </Banner>
      )}

      <h2 className="text-base font-semibold text-navy-900">What are you looking for?</h2>
      <Card className="flex flex-col gap-5">
        <KDField id="roles" prefilled={false} error={err('roles')}>
          {options ? <ChipGroup options={options.roles} value={b.roles} onChange={(x) => set('roles', x, 'roles')} /> : loading}
          <AddOwn placeholder="Another role" onAdd={(v) => addOwn('roles', v, options?.roles ?? [])} />
        </KDField>

        <KDField id="locs" prefilled={false} error={err('locs')}>
          {options ? <ChipGroup options={options.cities} value={b.locs} onChange={(x) => set('locs', x, 'locs')} /> : loading}
          <AddOwn placeholder="Another city" onAdd={(v) => addOwn('locs', v, options?.cities ?? [])} />
        </KDField>

        <KDField id="ctc" prefilled={false} hint="Lakhs per year. Shared with a company only when you apply." error={err('ctc')}>
          <div className="flex items-center gap-2">
            <b>₹</b>
            <Input aria-label="Expected CTC from, in LPA" inputMode="decimal" placeholder="11" value={b.ctcMin} invalid={!!err('ctc')} onChange={(e) => set('ctcMin', e.target.value, 'ctc')} onBlur={() => touch('ctc')} />
            <span className="text-muted">to</span>
            <Input aria-label="Expected CTC to, in LPA" inputMode="decimal" placeholder="14" value={b.ctcMax} invalid={!!err('ctc')} onChange={(e) => set('ctcMax', e.target.value, 'ctc')} onBlur={() => touch('ctc')} />
            <b>LPA</b>
          </div>
        </KDField>
      </Card>

      <h2 className="text-base font-semibold text-navy-900">{shownPrefill > 0 ? 'Check what we found' : 'About you'}</h2>
      <Card className="flex flex-col gap-5">
        <KDField id="name" prefilled={prefilled.includes('name')} error={err('name')}>
          <Input aria-label="Full name" autoComplete="name" placeholder="As on your resume" value={b.name} invalid={!!err('name')} onChange={(e) => set('name', e.target.value, 'name')} onBlur={() => touch('name')} />
        </KDField>

        <KDField id="location" prefilled={prefilled.includes('location')} error={err('location')}>
          <Input aria-label="Current city" placeholder="e.g. Andheri, Mumbai" value={b.location} invalid={!!err('location')} onChange={(e) => set('location', e.target.value, 'location')} onBlur={() => touch('location')} />
        </KDField>

        <KDField id="years" prefilled={prefilled.includes('years')} hint="Enter 0 if you are new to pharma sales." error={err('years')}>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" aria-label="Fewer years" onClick={() => stepYears(-1)}>−</Button>
            <Input
              aria-label="Total experience in years"
              inputMode="numeric"
              maxLength={2}
              placeholder="0"
              style={{ width: '5rem', textAlign: 'center' }}
              value={b.years}
              invalid={!!err('years')}
              onChange={(e) => set('years', e.target.value, 'years')}
              onBlur={() => touch('years')}
            />
            <Button type="button" variant="secondary" aria-label="More years" onClick={() => stepYears(1)}>+</Button>
            <span className="text-muted">years</span>
          </div>
        </KDField>

        <KDField id="desig" prefilled={prefilled.includes('desig')} error={err('desig')}>
          {options ? <ChipGroup multiple={false} options={options.designations} value={b.desig ? [b.desig] : []} onChange={(x) => set('desig', x[0] ?? '', 'desig')} /> : loading}
          <AddOwn placeholder="Other designation" onAdd={(v) => addOwn('desig', v, options?.designations ?? [])} />
        </KDField>
      </Card>
    </SetupShell>
  )
}