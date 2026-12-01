import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { SAMPLE_MANUAL, useProfile, type ManualDraft } from '../../lib/profile'
import { useSetup } from '../../lib/setup'
import { Banner, Button, Card } from '../../components/ui'
import { Checkbox, ChipGroup, Field, FieldSet, Input, Textarea } from '../../components/ui/forms'
import { SetupShell } from '../../components/setup/SetupShell'

type ListKey = 'skills' | 'therapy' | 'langs'

export function ManualProfile() {
  const navigate = useNavigate()
  const manual = useProfile((s) => s.manual)
  const setManual = useProfile((s) => s.setManual)
  const choosePath = useSetup((s) => s.choosePath)
  const reachStage = useSetup((s) => s.reachStage)
  const resetProfile = useProfile((s) => s.resetProfile)
  const optionsQ = useQuery({ queryKey: ['profile-options'], queryFn: api.getProfileOptions, staleTime: Infinity })
  const options = optionsQ.data
  const [missing, setMissing] = useState(false)

  const { register, handleSubmit, watch, setValue, trigger, formState: { errors, isSubmitted } } = useForm<ManualDraft>({ defaultValues: manual })
  const v = watch()

  // Fields that are not plain inputs (chips) still follow the same rules. Registered on every render so the rules stay current.
  register('qual', { validate: (x) => !!x || 'Pick your highest qualification.' })
  register('skills', { validate: (x) => x.length >= 3 || 'Pick at least 3 skills you have used at work.' })
  register('therapy', { validate: (x) => x.length > 0 || 'Pick at least one therapy area.' })
  register('langs', { validate: (x) => x.length > 0 || 'Pick at least one language.' })
  const jobsField = register('jobs', {
    validate: (x, form) => form.fresher || x.trim().length > 0 || 'Add at least one job, or tick “I am new to pharma sales”.',
  })
  const fresherField = register('fresher', { onChange: () => { if (isSubmitted) void trigger('jobs') } })

  // Save as they type, so progress survives a refresh.
  useEffect(() => {
    const sub = watch((values) => setManual(values as ManualDraft))
    return () => sub.unsubscribe()
  }, [watch, setManual])

  const setList = (k: ListKey, val: string[]) => setValue(k, val, { shouldDirty: true, shouldValidate: isSubmitted })
  const fillSample = () =>
    (Object.keys(SAMPLE_MANUAL) as (keyof ManualDraft)[]).forEach((k) => setValue(k, SAMPLE_MANUAL[k] as never, { shouldDirty: true }))

  const onValid = (values: ManualDraft) => {
    setMissing(false)
    setManual(values)
    resetProfile() // Review rebuilds the profile from this form
    choosePath('manual')
    reachStage('basics')
    navigate('/setup/key-details')
  }

  const scanInstead = () => {
    choosePath('resume')
    navigate('/setup/resume')
  }

  const loading = <p className="text-sm text-muted">Loading options…</p>

  return (
    <SetupShell
      step={2}
      title="Fill in your profile"
      onBack={() => navigate('/setup/start')}
      footer={
        <>
          <Button type="submit" form="manual-form">Continue to key details</Button>
          <Button type="button" variant="ghost" onClick={scanInstead}>Scan a resume instead</Button>
        </>
      }
    >
      <form id="manual-form" onSubmit={handleSubmit(onValid, () => setMissing(true))} noValidate className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-muted">No resume handy? Build your profile here. Upload one later to add detail.</p>
          {import.meta.env.DEV && <Button type="button" variant="ghost" onClick={fillSample}>Fill with sample</Button>}
        </div>

        {missing && Object.keys(errors).length > 0 && <Banner tone="err">A few details are missing. Check the fields marked below.</Banner>}
        {optionsQ.isError && (
          <Banner tone="err">
            We could not load the lists.{' '}
            <button type="button" className="font-medium underline" onClick={() => optionsQ.refetch()}>Try again</button>
          </Banner>
        )}

        <Card className="flex flex-col gap-4">
          <FieldSet id="qual" label="Highest qualification" required error={errors.qual?.message}>
            {options ? <ChipGroup multiple={false} options={options.qualifications} value={v.qual ? [v.qual] : []} onChange={(x) => setValue('qual', x[0] ?? '', { shouldDirty: true, shouldValidate: isSubmitted })} /> : loading}
          </FieldSet>
          <Field id="univ" label="University and year">
            <Input id="univ" placeholder="e.g. University of Mumbai, 2016" {...register('univ')} />
          </Field>
        </Card>

        <Card className="flex flex-col gap-4">
          <FieldSet
            id="jobs"
            label="Work history"
            required
            error={errors.jobs?.message}
            hint={v.fresher ? 'Internships or other sales experience can go under achievements.' : 'One job per line, latest first: company · designation · years · territory.'}
          >
            <Checkbox {...fresherField}>I am new to pharma sales</Checkbox>
            {!v.fresher && (
              <Textarea
                rows={3}
                aria-label="Work history, one job per line"
                placeholder="Company · Designation · 2019 to now · Territory"
                invalid={!!errors.jobs}
                aria-describedby={errors.jobs ? 'jobs-error' : undefined}
                {...jobsField}
              />
            )}
          </FieldSet>
          <Field id="territory" label="Current territory">
            <Input id="territory" placeholder="e.g. Mumbai West HQ · 180 doctors" {...register('territory')} />
          </Field>
        </Card>

        <Card>
          <FieldSet id="skills" label="Skills you use at work" required hint="Tap to select. Companies match these against each role." error={errors.skills?.message}>
            {options ? <ChipGroup options={options.skills} value={v.skills} onChange={(x) => setList('skills', x)} /> : loading}
          </FieldSet>
        </Card>

        <Card className="flex flex-col gap-4">
          <FieldSet id="therapy" label="Therapy areas" required error={errors.therapy?.message}>
            {options ? <ChipGroup options={options.therapyAreas} value={v.therapy} onChange={(x) => setList('therapy', x)} /> : loading}
          </FieldSet>
          <FieldSet id="langs" label="Languages you speak with doctors" required error={errors.langs?.message}>
            {options ? <ChipGroup options={options.languages} value={v.langs} onChange={(x) => setList('langs', x)} /> : loading}
          </FieldSet>
        </Card>

        <Card>
          <Field id="ach" label="Sales achievements" hint="Optional, but recruiters look for numbers.">
            <Textarea id="ach" rows={2} placeholder="e.g. 118% of target, FY 2024–25" {...register('ach')} />
          </Field>
        </Card>
      </form>
    </SetupShell>
  )
}