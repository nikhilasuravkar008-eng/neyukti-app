import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import logo from '../../assets/neyukti-logo.png'
import { api } from '../../lib/api'
import { OTP_LENGTH, OTP_MAX_TRIES, OTP_RESEND_SECONDS } from '../../lib/config'
import { useSession } from '../../lib/session'
import { Banner, Button } from '../../components/ui'
import { Checkbox, Field, Input } from '../../components/ui/forms'

type Method = 'phone' | 'email'
interface FormValues {
  method: Method
  phone: string
  email: string
  code: string
  consentProcess: boolean
}

const phoneRule = z.string().regex(/^\d{10}$/, 'Enter a 10-digit mobile number.')
const emailRule = z.string().email('Enter a valid email, like name@example.com.')
const codeRule = z.string().regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter the ${OTP_LENGTH}-digit code.`)
const check = (rule: z.ZodString) => (v: string) => {
  const r = rule.safeParse(v.trim())
  return r.success || r.error.issues[0].message
}
const contactOf = (v: FormValues) => (v.method === 'phone' ? `+91 ${v.phone.trim()}` : v.email.trim())

export function SignUp() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const signedIn = useSession((s) => s.signedIn)
  const savedContact = useSession((s) => s.contact)
  const signIn = useSession((s) => s.signIn)

  const inviteToken = params.get('invite')
  const inviteQ = useQuery({ queryKey: ['invite', inviteToken], queryFn: () => api.getInvite(inviteToken!), enabled: !!inviteToken })
  const invite = inviteQ.data

  const [codeSent, setCodeSent] = useState(false)
  const [tries, setTries] = useState(0)
  const [wait, setWait] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const { register, handleSubmit, watch, getValues, setValue, setError, clearErrors, setFocus, formState: { errors } } = useForm<FormValues>({
    defaultValues: { method: 'phone', phone: '', email: '', code: '', consentProcess: false },
  })
  const method = watch('method')
  const consent = watch('consentProcess')

  // Resend countdown.
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const sendCode = async (v: FormValues) => {
    setBusy(true)
    setNotice(null)
    try {
      await api.sendCode(contactOf(v))
      setCodeSent(true)
      setTries(0)
      setWait(OTP_RESEND_SECONDS)
      setValue('code', '')
      setTimeout(() => setFocus('code'), 0)
      return true
    } catch {
      setError('root.server', { message: 'We could not send the code. Check your connection and try again.' })
      return false
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = async (v: FormValues) => {
    if (!codeSent) {
      await sendCode(v)
      return
    }
    setBusy(true)
    try {
      await api.verifyCode(contactOf(v), v.code.trim())
      // The talent-database choice is asked later, on the Review step.
      signIn(contactOf(v), { process: v.consentProcess, talent: false })
      navigate('/setup', { replace: true })
    } catch {
      const next = tries + 1
      setTries(next)
      if (next >= OTP_MAX_TRIES) {
        setCodeSent(false)
        setValue('code', '')
        setError('root.server', { message: 'Too many wrong codes. Send a new code to try again.' })
      } else {
        setError('code', { message: `That code is not right. ${OTP_MAX_TRIES - next} tries left.` })
      }
    } finally {
      setBusy(false)
    }
  }

  const resend = async () => {
    if (await sendCode(getValues())) setNotice('We sent a new code.')
  }

  const change = () => {
    setCodeSent(false)
    setValue('code', '')
    setTries(0)
    setWait(0)
    setNotice(null)
    clearErrors()
  }

  const switchMethod = () => {
    setValue('method', method === 'phone' ? 'email' : 'phone')
    clearErrors()
  }

  const codeHint = `Sent to ${contactOf(getValues())}.${import.meta.env.DEV ? ` Mock: any ${OTP_LENGTH} digits work; 0000 fails.` : ''}`

  return (
    <div className="mx-auto max-w-md px-4 pb-44 pt-6 sm:pb-12 sm:pt-12">
      <Link to="/welcome" aria-label="Neyukti welcome page">
        <img src={logo} alt="Neyukti" className="h-10 w-auto" />
      </Link>
      <h1 className="mt-8 text-2xl font-semibold leading-tight text-navy-900 sm:text-3xl">Sign in or create your account</h1>
      <p className="mt-2 text-muted">
        {method === 'phone' ? 'We’ll text you' : 'We’ll email you'} a {OTP_LENGTH}-digit code. No password needed.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {signedIn && (
          <Banner tone="ok">
            Signed in as {savedContact}.{' '}
            <Link to="/setup" className="font-medium underline">Continue</Link>
          </Banner>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          {method === 'phone' ? (
            <Field id="phone" label="Mobile number" required error={errors.phone?.message}>
              <div className="flex gap-2">
                <span aria-hidden="true" className="grid min-h-11 w-16 shrink-0 place-items-center rounded-lg border border-muted/70 bg-page text-sm">+91</span>
                <Input
                  id="phone"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  placeholder="10-digit number"
                  readOnly={codeSent}
                  invalid={!!errors.phone}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  {...register('phone', { validate: (v) => (method === 'phone' ? check(phoneRule)(v) : true) })}
                />
              </div>
            </Field>
          ) : (
            <Field id="email" label="Email" required error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                readOnly={codeSent}
                invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                {...register('email', { validate: (v) => (method === 'email' ? check(emailRule)(v) : true) })}
              />
            </Field>
          )}

          {!codeSent && (
            <button type="button" onClick={switchMethod} className="min-h-11 self-start text-sm font-medium text-brand-700 hover:underline">
              {method === 'phone' ? 'Use email instead' : 'Use mobile number instead'}
            </button>
          )}

          {codeSent && (
            <div className="flex flex-col gap-2">
              <Field id="code" label="One-time code" required hint={codeHint} error={errors.code?.message}>
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={OTP_LENGTH}
                  className="tracking-[0.4em]"
                  invalid={!!errors.code}
                  aria-describedby={errors.code ? 'code-error' : undefined}
                  {...register('code', { validate: (v) => (codeSent ? check(codeRule)(v) : true) })}
                />
              </Field>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="ghost" disabled={wait > 0 || busy} onClick={resend}>
                  {wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
                </Button>
                <Button type="button" variant="ghost" onClick={change}>
                  Change {method === 'phone' ? 'number' : 'email'}
                </Button>
              </div>
              {notice && <p role="status" className="text-sm text-ok">{notice}</p>}
              <p className="text-xs text-muted">Next: scan your resume or fill in your profile · about 2 minutes</p>
            </div>
          )}

          <Checkbox {...register('consentProcess')}>
            I agree that Neyukti may process my resume and applications to assess my fit for jobs I apply to.
          </Checkbox>

          {invite && (
            <p className="text-xs text-muted">Invited by {invite.companyName} · {invite.roleTitle}, {invite.city}</p>
          )}

          {errors.root?.server && <Banner tone="err">{errors.root.server.message}</Banner>}

          {/* Fixed to the bottom on mobile, inline from small tablets up. */}
          <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-line bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:border-0 sm:bg-transparent sm:p-0">
            {!consent && <p className="text-center text-xs text-muted">Tick the consent box to continue.</p>}
            <Button type="submit" className="w-full" disabled={busy || !consent}>
              {busy ? 'Please wait…' : codeSent ? 'Verify and continue' : 'Continue'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}