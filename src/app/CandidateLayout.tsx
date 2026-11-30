import { NavLink, Outlet } from 'react-router-dom'
import clsx from 'clsx'
import logo from '../assets/neyukti-logo.png'

const NAV = [
  { to: 'home', label: 'Home' },
  { to: 'discover', label: 'Discover' },
  { to: 'matches', label: 'My matches' },
  { to: 'applications', label: 'Applications' },
  { to: 'profile', label: 'Profile' },
]

const link = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition-colors md:justify-start',
    isActive ? 'bg-navy-50 text-navy-900' : 'text-muted hover:bg-navy-50 hover:text-navy-900',
  )

// Mobile: top logo bar + bottom tab bar. Tablet and laptop (md+): left sidebar.
export function CandidateLayout() {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="hidden border-r border-line bg-white p-4 md:block">
        <img src={logo} alt="Neyukti" className="mb-6 h-10 w-auto" />
        <nav aria-label="Main" className="flex flex-col gap-1">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={link}>{n.label}</NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex items-center border-b border-line bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
          <img src={logo} alt="Neyukti" className="h-8 w-auto" />
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 md:px-8 md:pb-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={(s) => clsx(link(s), 'min-h-12 px-1 text-[11px]')}>
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
