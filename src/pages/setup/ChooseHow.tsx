import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Banner, Button, Pill } from '../../components/ui'
import { Dialog } from '../../components/ui/Dialog'
import { SetupShell } from '../../components/setup/SetupShell'
import { useSession } from '../../lib/session'
import { useSetup, type SetupPath } from '../../lib/setup'

function PathCard({ title, meta, text, recommended, onClick }: { title: string; meta: string; text: string; recommended?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full flex-col gap-2 rounded-xl border bg-white p-4 text-left shadow-sm transition-colors hover:bg-brand-50 ${recommended ? 'border-brand' : 'border-line'}`}
    >
      <span className="flex items-start justify-between gap-2">
        <span>
          <b className="block text-ink">{title}</b>
          <span className="text-sm text-muted">{meta}</span>
        </span>
        {recommended && <Pill tone="info">Recommended</Pill>}
      </span>
      <span className="text-sm text-muted">{text}</span>
    </button>
  )
}

export function ChooseHow() {
  const navigate = useNavigate()
  const contact = useSession((s) => s.contact)
  const signOut = useSession((s) => s.signOut)
  const choosePath = useSetup((s) => s.choosePath)
  const [confirmOut, setConfirmOut] = useState(false)

  const pick = (p: SetupPath) => {
    choosePath(p)
    navigate(p === 'resume' ? '/setup/resume' : '/setup/manual')
  }
  const leave = () => {
    signOut()
    navigate('/welcome', { replace: true })
  }

  return (
    <SetupShell step={1} title="Build your profile" backLabel="Sign out" onBack={() => setConfirmOut(true)}>
      <Banner tone="ok">Signed in with {contact}</Banner>
      <h2 className="text-xl font-semibold text-ink">How would you like to create your profile?</h2>

      <PathCard
        recommended
        title="Scan my resume"
        meta="PDF or DOCX · about 1 minute"
        text="We read your experience, employers, skills, therapy areas and languages and fill your profile for you."
        onClick={() => pick('resume')}
      />
      <PathCard
        title="Fill in manually"
        meta="No resume needed · about 5 minutes"
        text="Choose from lists for qualification, skills, therapy areas and languages. Type only your work history."
        onClick={() => pick('manual')}
      />

      <div className="rounded-xl bg-navy-50 p-4">
        <b className="text-sm text-navy-900">Either way, we then ask 3 things a resume can’t tell us</b>
        <ul className="mt-2 list-disc pl-5 text-sm text-muted">
          <li>The roles you are looking for</li>
          <li>Where you want to work</li>
          <li>Your expected package (CTC)</li>
        </ul>
        <p className="mt-2 text-xs text-muted">Plus a quick check of your experience and current designation.</p>
      </div>

      <Dialog open={confirmOut} onClose={() => setConfirmOut(false)} title="Sign out?">
        <p className="text-sm text-muted">Your progress is saved. You can sign in again any time.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
          <Button onClick={leave}>Sign out</Button>
          <Button variant="secondary" onClick={() => setConfirmOut(false)}>Stay</Button>
        </div>
      </Dialog>
    </SetupShell>
  )
}