import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { KeyDetails, KeyDetailsField } from './keyDetails'

// What the candidate types on the Manual screen. Saved as they type.
export interface ManualDraft {
  qual: string
  univ: string
  jobs: string // one job per line: company · designation · years · territory
  fresher: boolean
  skills: string[]
  therapy: string[]
  langs: string[]
  territory: string
  ach: string
}

export const EMPTY_MANUAL: ManualDraft = {
  qual: '', univ: '', jobs: '', fresher: false, skills: [], therapy: [], langs: ['English'], territory: '', ach: '',
}

// Dev shortcut ("Fill with sample") for testing.
export const SAMPLE_MANUAL: ManualDraft = {
  qual: 'B.Pharm',
  univ: 'University of Mumbai, 2016',
  jobs: 'Example Generics · Medical Representative · 2019 to now · Andheri–Borivali\nSunrise Remedies · Medical Representative · 2016–2019 · Thane',
  fresher: false,
  skills: ['Doctor detailing', 'Territory coverage', 'Territory planning', 'RCPA analysis', 'KOL engagement', 'Call reporting', 'Product knowledge'],
  therapy: ['Cardiology', 'Diabetes'],
  langs: ['English', 'Hindi', 'Marathi'],
  territory: 'Mumbai West HQ · 180 doctors on call list',
  ach: '118% of target, FY 2024–25\nRank 3 of 42 in West zone',
}

interface ProfileState {
  manual: ManualDraft
  setManual: (m: ManualDraft) => void
  keyDetails: KeyDetails | null // null until the Key details screen is first opened
  prefilled: KeyDetailsField[] // which fields were filled in for the candidate
  setKeyDetails: (k: KeyDetails, prefilled: KeyDetailsField[]) => void
}

// MOCK: kept in this browser. The real backend will save the profile per account.
export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      manual: EMPTY_MANUAL,
      setManual: (manual) => set({ manual }),
      keyDetails: null,
      prefilled: [],
      setKeyDetails: (keyDetails, prefilled) => set({ keyDetails, prefilled }),
    }),
    { name: 'neyukti-profile' },
  ),
)