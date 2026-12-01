import { yearsFromJobs, type KeyDetails } from './keyDetails'
import type { ManualDraft } from './profile'

// The candidate's full profile, as shown on Review (and later on the Resume tab).
export interface Profile {
  name: string
  email: string
  phone: string
  location: string
  designation: string
  years: number
  education: string
  certifications: string
  employers: string
  skills: string[]
  projects: string
  achievements: string
  therapy: string[]
  products: string
  territory: string
  languages: string[]
  acl: string // A-class doctor count
  team: string // team or coaching experience
  ctc: string
}

export type SectionKey =
  | 'education' | 'certifications' | 'employers' | 'years' | 'skills' | 'projects'
  | 'achievements' | 'therapy' | 'products' | 'territory' | 'languages' | 'acl' | 'team'
export type SectionType = 'text' | 'lines' | 'num' | 'list'

export const SECTIONS: { key: SectionKey; label: string; type: SectionType }[] = [
  { key: 'education', label: 'Education', type: 'text' },
  { key: 'certifications', label: 'Certifications', type: 'text' },
  { key: 'employers', label: 'Previous employers & designations', type: 'lines' },
  { key: 'years', label: 'Total work experience (years)', type: 'num' },
  { key: 'skills', label: 'Skills', type: 'list' },
  { key: 'projects', label: 'Projects', type: 'lines' },
  { key: 'achievements', label: 'Sales achievements', type: 'lines' },
  { key: 'therapy', label: 'Therapy areas', type: 'list' },
  { key: 'products', label: 'Product knowledge', type: 'text' },
  { key: 'territory', label: 'Territory experience', type: 'text' },
  { key: 'languages', label: 'Languages', type: 'list' },
]

// Details that recruiters like, shown as "missing" until the candidate adds them.
export const MISSING: { key: 'acl' | 'team'; label: string; why: string }[] = [
  { key: 'acl', label: 'A-class doctor count', why: 'Recruiters use it to judge territory depth.' },
  { key: 'team', label: 'Team or coaching experience', why: 'Needed for Territory Manager and above.' },
]

export function sectionMeta(key: SectionKey): { label: string; type: SectionType } {
  const s = SECTIONS.find((x) => x.key === key)
  if (s) return s
  const m = MISSING.find((x) => x.key === key)
  return { label: m?.label ?? key, type: 'text' }
}

export const valueOf = (p: Profile, key: SectionKey): string => {
  const v = p[key]
  return Array.isArray(v) ? v.join(', ') : String(v ?? '')
}

// What the candidate typed on Key details always wins over anything else.
export function applyKeyDetails(p: Profile, k: KeyDetails): Profile {
  return { ...p, name: k.name.trim(), location: k.location.trim(), years: Number(k.years), designation: k.desig.trim(), ctc: `₹${k.ctcMin}–${k.ctcMax} LPA` }
}

export function profileFromManual(m: ManualDraft, k: KeyDetails | null, contact: string | null): Profile {
  const isEmail = !!contact && contact.includes('@')
  const p: Profile = {
    name: '',
    email: isEmail ? contact! : '',
    phone: contact && !isEmail ? contact : '',
    location: '',
    designation: '',
    years: m.fresher ? 0 : yearsFromJobs(m.jobs),
    education: [m.qual, m.univ.trim()].filter(Boolean).join(', '),
    certifications: '',
    employers: m.fresher ? '' : m.jobs.trim(),
    skills: [...m.skills],
    projects: '',
    achievements: m.ach.trim(),
    therapy: [...m.therapy],
    products: '',
    territory: m.territory.trim(),
    languages: [...m.langs],
    acl: '',
    team: '',
    ctc: '',
  }
  return k ? applyKeyDetails(p, k) : p
}