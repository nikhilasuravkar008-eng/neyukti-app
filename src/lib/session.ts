import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Consent {
  process: boolean // required, ticked at sign-up
  talent: boolean // optional, asked on the Review step
}

interface SessionState {
  signedIn: boolean
  contact: string | null
  consent: Consent
  signIn: (contact: string, consent: Consent) => void
  setTalentConsent: (v: boolean) => void
  signOut: () => void
}

// MOCK session, kept in localStorage so a refresh keeps you signed in.
// When the real backend exists, this is replaced by the real login session.
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      signedIn: false,
      contact: null,
      consent: { process: false, talent: false },
      signIn: (contact, consent) => set({ signedIn: true, contact, consent }),
      setTalentConsent: (talent) => set((s) => ({ consent: { ...s.consent, talent } })),
      signOut: () => set({ signedIn: false, contact: null, consent: { process: false, talent: false } }),
    }),
    { name: 'neyukti-session' },
  ),
)