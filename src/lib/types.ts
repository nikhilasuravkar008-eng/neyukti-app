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

