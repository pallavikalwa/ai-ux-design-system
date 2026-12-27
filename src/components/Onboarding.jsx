import { validPin } from '../lib/delivery'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bell, Check, MapPin, ShieldCheck } from 'lucide-react'
import { useQuickAiStore } from '../store/useQuickAiStore'

const STEPS = ['sign-in', 'otp', 'location', 'notify', 'done']
const OTP_LENGTH = 4

function PrimaryButton({ children, onClick, disabled = false, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn-emerald flex h-12 w-full items-center justify-center gap-2 px-5 text-[15px] font-semibold active:scale-[0.99]"
    >
      {children}
    </button>
  )
}

function SecondaryButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] px-5 text-[14px] font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-warm-ivory)] active:scale-[0.99]"
    >
      {children}
    </button>
  )
}

function StepHeader({ onBack, onSkip, stepLabel }) {
  return (
    <header className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          disabled={!onBack}
          onClick={onBack}
          aria-label="Back"
          className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
        >
          <ArrowLeft />
        </button>
      <span className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
        {stepLabel}
      </span>
      {onSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="flex min-h-[44px] items-center rounded-xl px-3 text-[13px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          Skip
        </button>
      ) : (
        <span className="h-11 w-11" aria-hidden="true" />
      )}
    </header>
  )
}

function SignIn({ phone, setPhone, onOtp, onGuest }) {
  const digits = phone.replace(/\D/g, '').slice(0, 10)
  const valid = digits.length === 10

  return (
    <div className="paper-bg flex min-h-dvh w-full flex-col justify-between">
      <StepHeader stepLabel="Welcome" />
      <div className="mx-auto my-auto w-full p-4">
        <h1 className="mb-6 text-center text-3xl font-bold text-[var(--color-emerald)]">QuickAI</h1>
        <div className="bento-card mx-auto w-full max-w-[420px] p-5 sm:p-6">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
            Demo Sign-In
          </p>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            No real SMS or account credentials are sent or stored.
          </p>

          <div className="mt-4 space-y-3">
            <label
              htmlFor="onboarding-phone"
              className="flex h-12 w-full items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] px-3.5"
            >
              <span className="shrink-0 text-[14px] font-bold tabular-nums text-[var(--color-text-primary)]">
                +91
              </span>
              <input
                id="onboarding-phone"
                value={digits}
                onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                placeholder="10-digit demo number"
                aria-label="Demo phone number"
                className="h-full min-w-0 flex-1 bg-transparent text-[14px] font-medium tabular-nums text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]"
              />
            </label>
            <PrimaryButton onClick={onOtp} disabled={!valid}>
              Continue with Demo OTP
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>

          <button
            type="button"
            onClick={onGuest}
            className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl text-[14px] font-semibold text-[var(--color-deep-forest)] underline underline-offset-4 hover:text-[var(--color-emerald)]"
          >
            Browse as Guest
          </button>
        </div>
      </div>
    </div>
  )
}

function OtpScreen({ phone, onNext, onBack, onSkip }) {
  const [seconds, setSeconds] = useState(30)
  useEffect(() => {
    if (!seconds) return
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''))
  const inputs = useRef([])
  const filled = otp.every((d) => d !== '')

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  const setDigit = (index, value) => {
    const clean = value.replace(/\D/g, '')
    if (!clean) {
      setOtp((prev) => prev.map((d, i) => (i === index ? '' : d)))
      return
    }
    setOtp((prev) => {
      const next = [...prev]
      clean.split('').forEach((digit, offset) => {
        if (index + offset < OTP_LENGTH) next[index + offset] = digit
      })
      return next
    })
    inputs.current[Math.min(OTP_LENGTH - 1, index + clean.length)]?.focus()
  }

  return (
    <div className="paper-bg flex min-h-dvh flex-col">
      <StepHeader onBack={onBack} onSkip={onSkip} stepLabel="Step 2 of 4 · Demo OTP" />
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-4 pb-10">
        <div className="bento-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-[var(--font-manrope)] text-[24px] font-bold text-[var(--color-text-primary)]">
            Enter Demo OTP
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            Simulated verification for +91 {phone || '0000000000'}. Enter any 4 digits (no SMS is sent).
          </p>

          <div className="mt-5 grid grid-cols-4 gap-3" role="group" aria-label="4-digit demo OTP">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputs.current[i] = el }}
                value={digit}
                onChange={(event) => setDigit(i, event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Backspace' && !otp[i] && i > 0) {
                    inputs.current[i - 1]?.focus()
                  }
                }}
                type="text"
                inputMode="numeric"
                maxLength={OTP_LENGTH}
                aria-label={`OTP digit ${i + 1}`}
                className="h-14 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] text-center text-[22px] font-bold tabular-nums text-[var(--color-text-primary)]"
              />
            ))}
          </div>

          <button className="min-h-11 tabular-nums" disabled={seconds > 0} onClick={() => {
            setOtp(Array(OTP_LENGTH).fill(''))
            setSeconds(30)
            inputs.current[0]?.focus()
          }}>{seconds ? 'Resend in ' + seconds + 's' : 'Resend demo OTP'}</button>
          <div className="mt-6">
            <PrimaryButton onClick={onNext} disabled={!filled}>
              Verify OTP
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function PermissionStep({ location, onBack, onNext }) {
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [manual, setManual] = useState(false)
  const request = async () => {
    try {
      if (location) {
        setMessage('Waiting for location access…')
        navigator.geolocation.getCurrentPosition(
          () => setMessage('Location allowed. Enter your delivery address below. Coordinates are not stored.'),
          () => setMessage('Location unavailable. Enter your address or skip.'),
          { timeout: 8000 },
        )
        setManual(true)
      } else if (await Notification.requestPermission() === 'granted') onNext()
      else setMessage('Notifications blocked. You can continue without them.')
    } catch {
      setMessage('Permission unavailable. You can skip this step.')
    }
  }
  const save = event => {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    const missing = {}
    if (!fields.line1.trim()) missing.line1 = 'Enter a street address.'
    if (!fields.city.trim()) missing.city = 'Enter a city.'
    if (!validPin(fields.pincode)) missing.pincode = 'Enter a six-digit PIN.'
    setErrors(missing)
    const first = Object.keys(missing)[0]
    if (first) return form.elements.namedItem(first).focus()
    const store = useQuickAiStore.getState()
    const address = store.addAddress({ label: 'HOME', ...fields })
    store.setDefaultAddress(address.id)
    onNext()
  }
  return <div className="flex min-h-dvh flex-col">
    <StepHeader onBack={onBack} onSkip={onNext} stepLabel={location ? 'Delivery' : 'Preferences'} />
    <section className="mx-auto my-auto w-full max-w-sm space-y-4 p-4">
      {location ? <MapPin /> : <Bell />}
      <h1 className="text-2xl font-bold">{location ? 'Where should we deliver?' : 'Stay in the loop'}</h1>
      <p>{location ? 'Location is optional. Addresses are stored in this browser.' : 'Optional browser permission for order alerts. This prototype sends no notifications.'}</p>
      <PrimaryButton onClick={request}>{location ? 'Allow location' : 'Allow notifications'}</PrimaryButton>
      <p role="status">{message}</p>
      {location ? <button className="min-h-11" onClick={() => setManual(true)}>Enter address manually</button>
        : <SecondaryButton onClick={onNext}>Maybe Later</SecondaryButton>}
      {manual && <form noValidate className="space-y-3" onSubmit={save}>
        {Object.entries({ line1: 'Street address', city: 'City', pincode: 'PIN code' }).map(([name, label]) =>
          <div key={name}>
            <label htmlFor={'setup-' + name}>{label} *</label>
            <input id={'setup-' + name} className="block min-h-12 w-full rounded-xl border bg-white px-3"
              required name={name} aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? 'setup-error-' + name : undefined}
              onChange={() => { if (errors[name]) setErrors({ ...errors, [name]: undefined }) }} />
            {errors[name] && <p id={'setup-error-' + name} role="alert" className="text-[var(--color-error)]">{errors[name]}</p>}
          </div>)}
        <button type="button" className="min-h-11" onClick={() => { setErrors({}); setManual(false) }}>Cancel</button>
        <PrimaryButton type="submit">Save address</PrimaryButton>
      </form>}
    </section>
  </div>
}

function DoneScreen({ onFinish, onBack }) {
  return (
    <div className="paper-bg flex min-h-dvh items-center justify-center px-4">
      <div className="absolute inset-x-0 top-0"><StepHeader onBack={onBack} stepLabel="Complete" /></div>
      <div className="bento-card w-full max-w-[420px] p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
          <Check className="h-7 w-7" strokeWidth={2.5} />
        </span>
        <h2 className="mt-4 font-[var(--font-manrope)] text-[24px] font-bold text-[var(--color-text-primary)]">
          You’re All Set
        </h2>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Cart, wishlist, addresses, and simulated orders persist locally in your browser.
        </p>
        <div className="mt-6">
          <PrimaryButton onClick={onFinish}>Go to Home</PrimaryButton>
        </div>
      </div>
    </div>
  )
}

export default function Onboarding({ onFinish }) {
  const [index, setIndex] = useState(() => {
    try {
      return Math.max(0, STEPS.indexOf(sessionStorage.getItem('setup')))
    } catch { return 0 }
  })
  const [phone, setPhone] = useState('')
  useEffect(() => {
    const restore = event => {
      const step = event.state?.setup ?? 0
      setIndex(step)
      try { sessionStorage.setItem('setup', STEPS[step]) } catch { /* memory only */ }
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  const go = i => {
    if (i) history.pushState({ ...history.state, setup: i }, '')
    else history.replaceState({ ...history.state, setup: 0 }, '')
    try { sessionStorage.setItem('setup', STEPS[i]) } catch { /* in-memory progress */ }
    setIndex(i)
  }
  const finish = () => { go(0); onFinish() }
  const next = () => go(index + 1)
  const back = () => {
    if (history.state?.setup) history.back()
    else {
      setIndex(index - 1)
      try { sessionStorage.setItem('setup', STEPS[index - 1]) } catch { /* memory only */ }
    }
  }
  if (index === 1) return <OtpScreen phone={phone} onNext={next} onBack={back} onSkip={next} />
  if (index === 2 || index === 3) return <PermissionStep key={index} location={index === 2} onNext={next} onBack={back} />
  if (index === 4) return <DoneScreen onFinish={finish} onBack={back} />
  return <SignIn phone={phone} setPhone={setPhone} onOtp={next} onGuest={finish} />
}
