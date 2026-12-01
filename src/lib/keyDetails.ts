import type { ManualDraft } from './profile'

export interface KeyDetails {
  name: string
  location: string
  years: string // kept as text while typing
  desig: string
  roles: string[]
  locs: string[]
  ctcMin: string
  ctcMax: string
}

export type KeyDetailsField = 'name' | 'location' | 'years' | 'desig' | 'roles' | 'locs' | 'ctc'

export const EMPTY_KEY_DETAILS: KeyDetails = { name: '', location: '', years: '', desig: '', roles: [], locs: [], ctcMin: '', ctcMax: '' }

export const KEY_DETAILS_LABEL: Record<KeyDetailsField, string> = {
  name: 'Full name',
  location: 'Current city',
  years: 'Total experience',
  desig: 'Current designation',
  roles: 'Roles you want',
  locs: 'Preferred locations',
  ctc: 'Expected CTC',
}

// The rules for this screen. Continue stays disabled while this returns anything.
export function keyDetailsErrors(b: KeyDetails): Partial<Record<KeyDetailsField, string>> {
  const e: Partial<Record<KeyDetailsField, string>> = {}
  const years = b.years.trim()
  const lo = Number(b.ctcMin)
  const hi = Number(b.ctcMax)
  if (b.name.trim().length < 3) e.name = 'Enter your full name.'
  if (!b.location.trim()) e.location = 'Enter the city you work from.'
  if (!/^\d{1,2}$/.test(years) || Number(years) > 45) e.years = 'Enter whole years, from 0 to 45. Enter 0 if you are new.'
  if (!b.desig.trim()) e.desig = 'Pick your current designation, or add your own.'
  if (b.roles.length === 0) e.roles = 'Pick at least one role you want.'
  if (b.locs.length === 0) e.locs = 'Pick at least one location.'
  if (!b.ctcMin || !b.ctcMax || !(lo > 0) || Number.isNaN(hi)) e.ctc = 'Enter your expected CTC as a range in LPA, for example 11 to 14.'
  else if (hi < lo) e.ctc = 'The upper end must be at least the lower end.'
  else if (hi > 200) e.ctc = 'Enter the amount in lakhs per annum (LPA).'
  return e
}

// Years of experience guessed from the earliest year in the work history.
export function yearsFromJobs(jobs: string, now = new Date().getFullYear()): number {
  const ys = (jobs.match(/\b(19|20)\d{2}\b/g) ?? []).map(Number)
  return ys.length ? Math.max(0, now - Math.min(...ys)) : 0
}

// Designation = the second part of the first job line ("Company · Designation · years · territory").
export function designationFromJobs(jobs: string): string {
  const first = jobs.split('\n')[0].split('·').map((x) => x.trim())
  return first[1] ?? ''
}

// First visit: fill in what we already know from the Manual form. Typed values always win later.
export function seedFromManual(m: ManualDraft): { values: KeyDetails; prefilled: KeyDetailsField[] } {
  const values = { ...EMPTY_KEY_DETAILS }
  const prefilled: KeyDetailsField[] = []
  const jobs = m.fresher ? '' : m.jobs.trim()
  if (m.fresher) {
    values.years = '0'
    prefilled.push('years')
  } else if (jobs) {
    values.years = String(yearsFromJobs(jobs))
    prefilled.push('years')
  }
  const desig = designationFromJobs(jobs)
  if (desig) {
    values.desig = desig
    prefilled.push('desig')
  }
  return { values, prefilled }
}

// Dev shortcut ("Fill with sample") for testing.
export const SAMPLE_KEY_DETAILS: KeyDetails = {
  name: 'Priya Sharma',
  location: 'Andheri, Mumbai',
  years: '10',
  desig: 'Medical Representative',
  roles: ['Territory Manager'],
  locs: ['Mumbai'],
  ctcMin: '11',
  ctcMax: '14',
}