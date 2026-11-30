// Data shapes the screens use. This is our proposed contract for the backend.
export interface Candidate {
  id: string
  name: string
  headline: string
  city: string
}

export interface Company {
  id: string
  name: string
  logoUrl?: string // initials are shown when missing
}

export interface OpenRole {
  id: string
  title: string
  company: Company
  city: string
  salary: string // display text, e.g. "₹9–12 LPA"
  minYears: number
  maxYears: number
}

// Shown on Sign up when someone arrives from a company's invite link.
export interface Invite {
  companyName: string
  roleTitle: string
  city: string
}

// Options for the profile forms.
export interface ProfileOptions {
  qualifications: string[]
  skills: string[]
  therapyAreas: string[]
  languages: string[]
  designations: string[]
  roles: string[] // roles a candidate can say they want
  cities: string[]
}