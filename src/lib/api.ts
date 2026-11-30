// Mock API. The backend is built by someone else: every screen calls these functions only,
// so swapping in the real API later means changing this file, not the screens.
export interface Candidate { id: string; name: string; headline: string; city: string }

const delay = <T,>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(v), ms))

export const api = {
  getMe: () => delay<Candidate>({ id: 'me', name: 'Priya Sharma', headline: 'Medical Representative', city: 'Mumbai' }),
}
