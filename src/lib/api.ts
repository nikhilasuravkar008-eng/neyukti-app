import type { Candidate, Invite, OpenRole, ProfileOptions } from './types'

// Mock API. The backend is built by someone else: every screen calls these functions only,
// so swapping in the real API later means changing this file, not the screens.

const delay = <T,>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(v), ms))

// Set a flag to true to test that screen's error state.
export const mockControls = { failRoles: false, failSendCode: false }

const SAMPLE_ROLES: OpenRole[] = [
  { id: 'mr', title: 'Medical Representative', company: { id: 'ep', name: 'Example Pharma' }, city: 'Mumbai West', salary: '₹5–7 LPA', minYears: 1, maxYears: 4 },
  { id: 'tm', title: 'Territory Manager', company: { id: 'ep', name: 'Example Pharma' }, city: 'Mumbai West', salary: '₹10–14 LPA', minYears: 4, maxYears: 8 },
  { id: 'asm', title: 'Area Sales Manager', company: { id: 'ep', name: 'Example Pharma' }, city: 'Pune', salary: '₹14–18 LPA', minYears: 6, maxYears: 10 },
  { id: 'rsm', title: 'Regional Sales Manager', company: { id: 'ep', name: 'Example Pharma' }, city: 'West zone', salary: '₹22–28 LPA', minYears: 10, maxYears: 15 },
  { id: 'st', title: 'Sales Trainer', company: { id: 'ep', name: 'Example Pharma' }, city: 'Mumbai HO', salary: '₹9–13 LPA', minYears: 5, maxYears: 10 },
  { id: 'x-nova', title: 'Product Executive · Cardiology', company: { id: 'nova', name: 'Nova Lifesciences' }, city: 'Thane', salary: '₹9–12 LPA', minYears: 2, maxYears: 5 },
  { id: 'x-vaxa', title: 'Business Executive · Vaccines', company: { id: 'vaxa', name: 'Vaxa Biologics' }, city: 'Mumbai', salary: '₹8–10 LPA', minYears: 2, maxYears: 5 },
]

export const api = {
  getMe: () => delay<Candidate>({ id: 'me', name: 'Priya Sharma', headline: 'Medical Representative', city: 'Mumbai' }),

  getOpenRoles: async (): Promise<OpenRole[]> => {
    await delay(null, 400)
    if (mockControls.failRoles) throw new Error('Could not load open roles')
    return SAMPLE_ROLES
  },

  sendCode: async (_contact: string): Promise<void> => {
    await delay(null, 500)
    if (mockControls.failSendCode) throw new Error('SEND_FAILED')
  },

  // Mock: any code works, except 0000, so the wrong-code state can be tested.
  verifyCode: async (_contact: string, code: string): Promise<void> => {
    await delay(null, 500)
    if (code === '0000') throw new Error('WRONG_CODE')
  },

  // Mock: only the token "example-pharma-tm" is a valid invite.
  getInvite: async (token: string): Promise<Invite | null> => {
    await delay(null, 200)
    return token === 'example-pharma-tm'
      ? { companyName: 'Example Pharma', roleTitle: 'Territory Manager', city: 'Mumbai West' }
      : null
  },

  // Mock lists. The real backend may serve these, or they may stay fixed (to confirm).
  getProfileOptions: async (): Promise<ProfileOptions> => {
    await delay(null, 200)
    return {
      qualifications: ['B.Pharm', 'M.Pharm', 'D.Pharm', 'B.Sc', 'M.Sc', 'MBA'],
      skills: [
        'Brand planning', 'Budget management', 'CME planning', 'CRM tools', 'Call reporting', 'Coaching',
        'Cold-chain coordination', 'Content creation', 'Distributor management', 'Doctor detailing',
        'Hiring and training', 'Hospital tenders', 'KOL engagement', 'Key account management',
        'Multi-team leadership', 'Paediatrician engagement', 'Product knowledge', 'RCPA analysis',
        'Sales forecasting', 'Team coaching', 'Team management', 'Territory coverage', 'Territory planning',
        'Training certification', 'Training delivery', 'Zonal business planning',
      ],
      therapyAreas: ['Cardiology', 'Diabetes', 'Respiratory', 'Oncology', 'Vaccines', 'Neurology', 'Gastro', 'Dermatology'],
      languages: ['English', 'Hindi', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Bengali'],
      designations: ['Trainee MR', 'Medical Representative', 'Senior MR', 'Territory Manager', 'Area Sales Manager', 'Regional Sales Manager', 'Sales Trainer', 'Product Executive'],
      roles: ['Medical Representative', 'Territory Manager', 'Area Sales Manager', 'Regional Sales Manager', 'Zonal Sales Manager', 'Sales Trainer', 'Product Executive', 'Key Account Manager'],
      cities: ['Mumbai', 'Thane', 'Navi Mumbai', 'Pune', 'Nashik', 'Ahmedabad', 'Nagpur'],
    }
  },
}