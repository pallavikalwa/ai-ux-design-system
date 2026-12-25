import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bell, Check, MapPin, ShieldCheck } from 'lucide-react'
import BrandedBag from './BrandedBag'
import AiAvatar from './AiAvatar'
import { AppleIcon, GoogleIcon } from './BrandIcons'

const STEPS = ['splash', 'otp', 'location', 'notify', 'done']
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
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2} />
        </button>
      ) : (
        <span className="h-11 w-11" aria-hidden="true" />
      )}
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

function SplashScreen({ phone, setPhone, onOtp, onSocial, onGuest }) {
  const digits = phone.replace(/\D/g, '').slice(0, 10)
  const valid = digits.length === 10

  return (
    <div className="paper-bg flex min-h-dvh w-full flex-col justify-between px-4 py-6 lg:justify-center lg:px-8">
      <div className="mx-auto grid w-full max-w-[960px] grid-cols-1 items-center gap-8 lg:grid-cols-2">
        {/* Brand showcase */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <div className="flex items-center gap-2.5">
            <AiAvatar className="h-10 w-10" iconClassName="h-5 w-5" />
            <span className="font-[var(--font-manrope)] text-[22px] font-extrabold tracking-tight text-[var(--color-deep-forest)]">
              QuickAI
            </span>
          </div>

          <h1 className="mt-4 font-[var(--font-manrope)] text-[34px] font-extrabold leading-[1.1] tracking-tight text-[var(--color-text-primary)] sm:text-[42px]">
            Calm, tactile{' '}
            <span className="text-[var(--color-emerald)]">grocery shopping</span>.
          </h1>
          <p className="mt-3 max-w-[420px] text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            Browse the demo catalog, manage your cart offline in IndexedDB, and preview
            simulated checkout. Live AI stays disabled until billing protection is verified.
          </p>

          <div className="paper-grain mt-5 flex h-[180px] w-[180px] items-center justify-center overflow-hidden rounded-3xl bg-[var(--color-warm-oat)]/60 p-4 sm:h-[220px] sm:w-[220px]">
            <BrandedBag alt="QuickAI shopping bag" className="relative z-[2] h-full w-full" />
          </div>
        </div>

        {/* Auth card */}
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

          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-[var(--color-border)]" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              or
            </span>
            <span className="h-px flex-1 bg-[var(--color-border)]" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onSocial}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] text-[13px] font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-warm-ivory)]"
            >
              <GoogleIcon className="h-4 w-4" />
              Demo
            </button>
            <button
              type="button"
              onClick={onSocial}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] text-[13px] font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-warm-ivory)]"
            >
              <AppleIcon className="h-4 w-4" />
              Demo
            </button>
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

          <div className="mt-6">
            <PrimaryButton onClick={onNext} disabled={!filled}>
              Verify Demo OTP
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function LocationScreen({ onNext, onBack, onSkip }) {
  return (
    <div className="paper-bg flex min-h-dvh flex-col">
      <StepHeader onBack={onBack} onSkip={onSkip} stepLabel="Step 3 of 4 · Address" />
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-4 pb-10">
        <div className="bento-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
            <MapPin className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-[var(--font-manrope)] text-[24px] font-bold text-[var(--color-text-primary)]">
            Delivery address (demo)
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            QuickAI uses a local demo address. You can add or switch addresses anytime inside Profile.
          </p>
          <div className="mt-5 space-y-2.5">
            <PrimaryButton onClick={onNext}>Use Demo Address</PrimaryButton>
            <SecondaryButton onClick={onSkip}>Choose Later</SecondaryButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function NotifyScreen({ onNext, onBack, onSkip }) {
  return (
    <div className="paper-bg flex min-h-dvh flex-col">
      <StepHeader onBack={onBack} onSkip={onSkip} stepLabel="Step 4 of 4 · Preferences" />
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-4 pb-10">
        <div className="bento-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
            <Bell className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-[var(--font-manrope)] text-[24px] font-bold text-[var(--color-text-primary)]">
            Stay in the loop
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            Toggle simulated order and preference alerts anytime from Profile settings.
          </p>
          <div className="mt-5 space-y-2.5">
            <PrimaryButton onClick={onNext}>Continue to Store</PrimaryButton>
            <SecondaryButton onClick={onSkip}>Skip for Now</SecondaryButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function DoneScreen({ onFinish }) {
  return (
    <div className="paper-bg flex min-h-dvh items-center justify-center px-4">
      <div className="bento-card w-full max-w-[420px] p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
          <Check className="h-7 w-7" strokeWidth={2.5} />
        </span>
        <h2 className="mt-4 font-[var(--font-manrope)] text-[24px] font-bold text-[var(--color-text-primary)]">
          Ready to explore
        </h2>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Cart, wishlist, addresses, and simulated orders persist locally in your browser.
        </p>
        <div className="mt-6">
          <PrimaryButton onClick={onFinish}>Start Shopping</PrimaryButton>
        </div>
      </div>
    </div>
  )
}

export default function Onboarding({ onFinish }) {
  const [step, setStep] = useState('splash')
  const [phone, setPhone] = useState('')

  const index = STEPS.indexOf(step)
  const go = (next) => setStep(next)
  const next = () => {
    const target = STEPS[index + 1]
    if (target) setStep(target)
    else onFinish()
  }

  if (step === 'otp') {
    return <OtpScreen phone={phone} onNext={next} onBack={() => go('splash')} onSkip={onFinish} />
  }
  if (step === 'location') {
    return <LocationScreen onNext={next} onBack={() => go('otp')} onSkip={onFinish} />
  }
  if (step === 'notify') {
    return <NotifyScreen onNext={next} onBack={() => go('location')} onSkip={onFinish} />
  }
  if (step === 'done') {
    return <DoneScreen onFinish={onFinish} />
  }

  return (
    <SplashScreen
      phone={phone}
      setPhone={setPhone}
      onOtp={() => go('otp')}
      onSocial={onFinish}
      onGuest={onFinish}
    />
  )
}
