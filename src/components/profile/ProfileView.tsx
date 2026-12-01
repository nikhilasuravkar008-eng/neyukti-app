import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Banner, Button, Card, Pill } from '../ui'
import { Dialog } from '../ui/Dialog'
import { Field, Input, Textarea } from '../ui/forms'
import { MISSING, SECTIONS, sectionMeta, valueOf, type Profile, type SectionKey } from '../../lib/profileModel'

export type EditTarget = SectionKey | 'contact'

// The profile as the candidate sees it. Used on Review now, and on the Resume tab later.
export function ProfileView({ profile, edited, source, approved, onEdit }: { profile: Profile; edited: string[]; source: string; approved: boolean; onEdit: (t: EditTarget) => void }) {
  const missing = MISSING.filter((m) => !profile[m.key])
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-navy-900">{approved ? 'Your profile' : 'Check what we found'}</h2>
        {approved ? <Pill tone="ok">Approved</Pill> : <Pill tone="warn">Needs your approval</Pill>}
      </div>
      <p className="text-sm text-muted">
        {source}. Tap Edit to correct anything.
        {edited.length > 0 && ` You edited ${edited.length} section${edited.length > 1 ? 's' : ''}.`}
      </p>

      {missing.length > 0 && (
        <Banner tone="warn">
          <b className="block">{missing.length} thing{missing.length > 1 ? 's' : ''} missing</b>
          <ul className="mt-2 flex flex-col gap-2">
            {missing.map((m) => (
              <li key={m.key} className="flex items-start justify-between gap-3">
                <span>
                  <b>{m.label}</b>
                  <br />
                  {m.why}
                </span>
                <Button type="button" variant="secondary" onClick={() => onEdit(m.key)}>Add</Button>
              </li>
            ))}
          </ul>
        </Banner>
      )}

      <Card>
        <div className="flex items-start justify-between gap-2">
          <div>
            <b className="text-ink">{profile.name}</b>
            <p className="text-sm text-muted">{[profile.location, profile.phone, profile.email].filter(Boolean).join(' · ')}</p>
          </div>
          <Button type="button" variant="ghost" onClick={() => onEdit('contact')}>Edit</Button>
        </div>
      </Card>

      {SECTIONS.map((s) => (
        <Card key={s.key} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-navy-900">{s.label}</span>
            <div className="flex items-center gap-2">
              {edited.includes(s.key) && <Pill tone="info">Edited</Pill>}
              <Button type="button" variant="ghost" aria-label={`Edit ${s.label}`} onClick={() => onEdit(s.key)}>Edit</Button>
            </div>
          </div>
          {s.type === 'list' ? (
            (profile[s.key] as string[]).length ? (
              <div className="flex flex-wrap gap-2">
                {(profile[s.key] as string[]).map((x) => (
                  <span key={x} className="rounded-full bg-navy-50 px-3 py-1 text-sm text-navy-900">{x}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Not added yet</p>
            )
          ) : (
            <p className="whitespace-pre-line text-sm">{valueOf(profile, s.key) || <span className="text-muted">Not added yet</span>}</p>
          )}
        </Card>
      ))}
    </div>
  )
}

const HINTS: Partial<Record<SectionKey, string>> = {
  skills: 'Skills are matched against each job’s required and preferred skills.',
  team: 'e.g. Buddy-trained 2 new MRs in 2024 through joint field work.',
}

export function EditProfileDialog({ target, profile, onSave, onClose }: { target: EditTarget; profile: Profile; onSave: (patch: Partial<Profile>, key: string) => void; onClose: () => void }) {
  const meta = target === 'contact' ? null : sectionMeta(target)
  const [name, setName] = useState(profile.name)
  const [location, setLocation] = useState(profile.location)
  const [email, setEmail] = useState(profile.email)
  const [text, setText] = useState(target === 'contact' ? '' : valueOf(profile, target))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)

  // Focus the first field once the dialog is open.
  useEffect(() => {
    const t = setTimeout(() => formRef.current?.querySelector<HTMLElement>('input, textarea')?.focus(), 0)
    return () => clearTimeout(t)
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (target === 'contact') {
      const er: Record<string, string> = {}
      if (name.trim().length < 3) er.name = 'Enter your full name.'
      if (!location.trim()) er.location = 'Enter your location.'
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) er.email = 'Enter a valid email.'
      setErrors(er)
      if (Object.keys(er).length) return
      onSave({ name: name.trim(), location: location.trim(), email: email.trim() }, 'contact')
      onClose()
      return
    }
    const t = text.trim()
    if (!t) return setErrors({ v: 'This cannot be empty.' })
    if (meta!.type === 'num' && !/^\d{1,2}$/.test(t)) return setErrors({ v: 'Enter years as a number.' })
    const value = meta!.type === 'list' ? t.split(',').map((x) => x.trim()).filter(Boolean) : meta!.type === 'num' ? Number(t) : t
    const patch = { [target]: value } as Partial<Profile>
    if (target === 'team' && !profile.skills.includes('Team coaching')) patch.skills = [...profile.skills, 'Team coaching']
    onSave(patch, target)
    onClose()
  }

  return (
    <Dialog open onClose={onClose} title={target === 'contact' ? 'Contact details' : `Edit: ${meta!.label}`}>
      <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-4">
        {target === 'contact' ? (
          <>
            <Field id="edit-name" label="Full name" required error={errors.name}>
              <Input id="edit-name" value={name} invalid={!!errors.name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field id="edit-location" label="Location" required error={errors.location}>
              <Input id="edit-location" value={location} invalid={!!errors.location} onChange={(e) => setLocation(e.target.value)} />
            </Field>
            <Field id="edit-email" label="Email" required error={errors.email}>
              <Input id="edit-email" type="email" value={email} invalid={!!errors.email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
          </>
        ) : (
          <Field id="edit-v" label={meta!.type === 'list' ? `${meta!.label} (comma-separated)` : meta!.label} required hint={HINTS[target]} error={errors.v}>
            {meta!.type === 'num' ? (
              <Input id="edit-v" inputMode="numeric" value={text} invalid={!!errors.v} onChange={(e) => setText(e.target.value)} />
            ) : (
              <Textarea id="edit-v" rows={meta!.type === 'list' ? 3 : 4} value={text} invalid={!!errors.v} onChange={(e) => setText(e.target.value)} />
            )}
          </Field>
        )}
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <Button type="submit">Save</Button>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Dialog>
  )
}