import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useProfile } from '../../lib/profile'
import { profileFromManual } from '../../lib/profileModel'
import { useSession } from '../../lib/session'
import { useSetup } from '../../lib/setup'
import { Banner, Button, Card } from '../../components/ui'
import { Checkbox } from '../../components/ui/forms'
import { EditProfileDialog, ProfileView, type EditTarget } from '../../components/profile/ProfileView'
import { SetupShell } from '../../components/setup/SetupShell'

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  )
}

export function Review() {
  const navigate = useNavigate()
  const contact = useSession((s) => s.contact)
  const talent = useSession((s) => s.consent.talent)
  const setTalentConsent = useSession((s) => s.setTalentConsent)
  const path = useSetup((s) => s.path)
  const reachStage = useSetup((s) => s.reachStage)

  const manual = useProfile((s) => s.manual)
  const keyDetails = useProfile((s) => s.keyDetails)
  const stored = useProfile((s) => s.profile)
  const edited = useProfile((s) => s.edited)
  const approved = useProfile((s) => s.approved)
  const ensureProfile = useProfile((s) => s.ensureProfile)
  const updateProfile = useProfile((s) => s.updateProfile)
  const approve = useProfile((s) => s.approve)

  const [editing, setEditing] = useState<EditTarget | null>(null)
  const [ok, setOk] = useState(false)
  const [okError, setOkError] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  // Build and save the profile the first time Review opens.
  useEffect(() => {
    ensureProfile(contact)
  }, [ensureProfile, contact])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 3000)
    return () => clearTimeout(t)
  }, [notice])

  if (!keyDetails) return <Navigate to="/setup/key-details" replace />
  const profile = stored ?? profileFromManual(manual, keyDetails, contact)

  const onApprove = () => {
    if (!ok) {
      setOkError(true)
      return
    }
    // A second tap never approves twice.
    if (!approved) {
      approve()
      reachStage('approved')
    }
    navigate('/candidate/matches')
  }

  const years = Number(keyDetails.years)

  return (
    <SetupShell
      step={4}
      title="Check your profile"
      onBack={() => navigate('/setup/key-details')}
      footer={<Button onClick={onApprove}>Approve profile</Button>}
    >
      {notice && <Banner tone="ok">{notice}</Banner>}

      <Card>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-navy-900">Key details</span>
          <Button variant="ghost" onClick={() => navigate('/setup/key-details')}>Edit</Button>
        </div>
        <dl className="mt-1 divide-y divide-line">
          <KV label="Designation" value={keyDetails.desig} />
          <KV label="Experience" value={`${years} year${years === 1 ? '' : 's'}`} />
          <KV label="Roles you want" value={keyDetails.roles.join(', ')} />
          <KV label="Locations" value={keyDetails.locs.join(', ')} />
          <KV label="Expected CTC" value={`₹${keyDetails.ctcMin}–${keyDetails.ctcMax} LPA`} />
        </dl>
      </Card>

      <ProfileView
        profile={profile}
        edited={edited}
        source={path === 'manual' ? 'Entered manually' : 'From your resume'}
        approved={approved}
        onEdit={setEditing}
      />

      <div className="flex flex-col gap-3">
        <Checkbox checked={talent} onChange={(e) => setTalentConsent(e.target.checked)}>
          Optional: let other companies find me in the Neyukti talent database. Blocked companies never can.
        </Checkbox>
        <Checkbox
          checked={ok}
          onChange={(e) => {
            setOk(e.target.checked)
            if (e.target.checked) setOkError(false)
          }}
        >
          I have checked this information and it is accurate.
        </Checkbox>
        {okError && <p role="alert" className="text-xs text-err">Tick the box to confirm your details are accurate.</p>}
      </div>

      <Button variant="ghost" className="self-start" onClick={() => navigate('/setup/resume')}>Upload a different resume</Button>

      {editing && (
        <EditProfileDialog
          target={editing}
          profile={profile}
          onSave={(patch, key) => {
            updateProfile(patch, key)
            setNotice('Saved')
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </SetupShell>
  )
}