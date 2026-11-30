import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SetupPath = 'resume' | 'manual'
export type SetupStage = 'start' | 'profile' | 'basics' | 'review' | 'approved'
const ORDER: SetupStage[] = ['start', 'profile', 'basics', 'review', 'approved']
export const stageRank = (s: SetupStage) => ORDER.indexOf(s)

// Where each stage lives. The candidate can open their current stage or any earlier one, never a later one.
export function routeForStage(stage: SetupStage, path: SetupPath | null): string {
  switch (stage) {
    case 'start': return '/setup/start'
    case 'profile': return path === 'manual' ? '/setup/manual' : '/setup/resume'
    case 'basics': return '/setup/key-details'
    case 'review': return '/setup/review'
    case 'approved': return '/candidate/home'
  }
}

interface SetupState {
  path: SetupPath | null
  stage: SetupStage // the furthest step reached
  choosePath: (p: SetupPath) => void
  reachStage: (s: SetupStage) => void
}

// MOCK: progress is kept in this browser. The real backend will save it per account.
export const useSetup = create<SetupState>()(
  persist(
    (set) => ({
      path: null,
      stage: 'start',
      choosePath: (path) => set((s) => ({ path, stage: stageRank(s.stage) < stageRank('profile') ? 'profile' : s.stage })),
      reachStage: (stage) => set((s) => (stageRank(stage) > stageRank(s.stage) ? { stage } : s)),
    }),
    { name: 'neyukti-setup' },
  ),
)