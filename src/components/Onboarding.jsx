import { useEffect, useRef, useState } from 'react'
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  LocateFixed,
  MapPin,
  PencilLine,
  ShoppingBag,
  Zap,
} from 'lucide-react'

const STEPS = ['splash', 'welcome', 'otp', 'location', 'notify', 'done']
const OTP_LENGTH = 6
const RESEND_SECONDS = 45

function BrandMark({ size = 'md' }) {
  const big = size === 'lg'
  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex items-center justify-center rounded-[0.9rem] bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_12px_22px_-10px_rgba(16,185,129,0.95)] ${
          big ? 'h-11 w-11' : 'h-8 w-8'
        }`}
      >
        <Zap className={big ? 'h-5 w-5 fill-white' : 'h-4 w-4 fill-white'} strokeWidth={1.5} />
      </span>
      <span
        className={`font-extrabold tracking-tight text-neutral-900 ${big ? 'text-[26px]' : 'text-[19px]'}`}
      >
        QuickAI
      </span>
    </div>
  )
}

function PrimaryButton({ children, onClick, disabled = false, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-5 text-[13.5px] font-bold text-white shadow-[0_22px_40px_-16px_rgba(91,77,245,0.95)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
      className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-[13px] font-bold text-neutral-800 ring-1 ring-black/[0.06] shadow-[0_16px_28px_-20px_rgba(23,24,26,0.5)] transition hover:-translate-y-0.5 active:scale-[0.98]"
    >
      {children}
    </button>
  )
}

function SplashBag() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="relative h-[300px] w-[300px]">
      {/* soft ambient contact shadow that blends into the canvas */}
      <span className="absolute bottom-8 left-1/2 h-10 w-56 -translate-x-1/2 rounded-[50%] bg-neutral-900/20 blur-2xl" />
      <span className="absolute bottom-6 left-1/2 h-5 w-36 -translate-x-1/2 rounded-[50%] bg-emerald-900/15 blur-lg" />
      <div className="animate-float absolute inset-0 flex items-center justify-center">
        {failed ? (
          <ShoppingBag className="h-36 w-36 text-emerald-500" strokeWidth={1.4} />
        ) : (
          <img
            src="/images/bag.png"
            alt="QuickAI 3D grocery bag"
            draggable={false}
            onError={() => setFailed(true)}
            className="h-full w-full select-none object-contain drop-shadow-[0_26px_26px_rgba(23,24,26,0.16)]"
          />
        )}
      </div>
    </div>
  )
}

function SkipLink({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full px-3 py-1.5 text-[12px] font-bold text-neutral-400 transition hover:text-neutral-700 active:scale-95"
    >
      Skip
    </button>
  )
}

/* ---------- 1. Splash ---------- */
function SplashScreen({ onNext, onSkip }) {
  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-canvas px-6 pb-8 pt-5">
      <div className="flex justify-end">
        <SkipLink onClick={onSkip} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <SplashBag />

        <BrandMark size="lg" />
        <p className="mt-3 max-w-[270px] text-[14px] font-semibold leading-snug text-neutral-600">
          10 minutes delivery. Everything. Now.
        </p>
      </div>

      <div className="space-y-3">
        <PrimaryButton onClick={onNext}>
          Get Started
          <ArrowRight className="h-4 w-4" />
        </PrimaryButton>
        <button
          type="button"
          onClick={onSkip}
          className="mx-auto block rounded-full px-4 py-1.5 text-[12px] font-bold text-neutral-400 transition hover:text-neutral-700 active:scale-95"
        >
          Skip
        </button>
      </div>
    </div>
  )
}

/* ---------- 2. Welcome / Login ---------- */
function WelcomeScreen({ phone, setPhone, onNext, onSocial, onBack, onSkip }) {
  const digits = phone.replace(/\D/g, '').slice(0, 10)
  const valid = digits.length === 10

  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-canvas px-6 pb-8 pt-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-700 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)] transition active:scale-90"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <SkipLink onClick={onSkip} />
      </div>

      <div className="mt-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-emerald-500/15">
          <Zap className="h-3 w-3 fill-emerald-600 text-emerald-600" />
          Groceries in 10 minutes
        </span>
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Welcome to QuickAI
        </h1>
        <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-neutral-500">
          Sign in to shop fresh picks, snacks and daily needs at your door.
        </p>
      </div>

      <div className="mt-7">
        <label
          htmlFor="onboarding-phone"
          className="text-[11.5px] font-bold text-neutral-700"
        >
          Enter your mobile number
        </label>
        <div className="mt-2 flex h-[54px] items-center gap-2 rounded-[1.2rem] bg-white px-3 ring-1 ring-black/[0.06] shadow-[0_16px_30px_-22px_rgba(23,24,26,0.5)] focus-within:ring-2 focus-within:ring-accent/45">
          <span className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-[#F7F5F2] px-2.5 text-[13px] font-extrabold text-neutral-700">
            🇮🇳 +91
          </span>
          <input
            id="onboarding-phone"
            value={digits}
            onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="98765 43210"
            aria-label="Mobile number"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-bold tracking-wide text-neutral-900 outline-none placeholder:font-medium placeholder:text-neutral-400"
          />
        </div>

        <div className="mt-4">
          <PrimaryButton onClick={onNext} disabled={!valid}>
            Continue
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </div>
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-neutral-200" />
        <span className="text-[10.5px] font-extrabold tracking-[0.2em] text-neutral-400">OR</span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <div className="space-y-2.5">
        <SecondaryButton onClick={onSocial}>
          <span className="text-[15px] font-black text-[#4285F4]">G</span>
          Continue with Google
        </SecondaryButton>
        <SecondaryButton onClick={onSocial}>
          <Apple className="h-4 w-4 fill-neutral-900 text-neutral-900" />
          Continue with Apple
        </SecondaryButton>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="mx-auto mt-auto block rounded-full px-4 py-2 text-[12px] font-bold text-neutral-400 transition hover:text-neutral-700 active:scale-95"
      >
        Skip
      </button>
    </div>
  )
}

/* ---------- 3. Enter OTP ---------- */
function OtpScreen({ phone, onNext, onBack, onSkip }) {
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''))
  const [seconds, setSeconds] = useState(RESEND_SECONDS)
  const inputs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  const filled = otp.every((d) => d !== '')
  const shown = phone.replace(/\D/g, '').slice(0, 10)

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
    const jump = Math.min(OTP_LENGTH - 1, index + clean.length)
    inputs.current[jump]?.focus()
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) inputs.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus()
  }

  const resend = () => {
    setOtp(Array(OTP_LENGTH).fill(''))
    setSeconds(RESEND_SECONDS)
    inputs.current[0]?.focus()
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-canvas px-6 pb-8 pt-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-700 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)] transition active:scale-90"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <SkipLink onClick={onSkip} />
      </div>

      <div className="mt-8">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Enter OTP
        </h1>
        <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-neutral-500">
          We sent a 6-digit code to{' '}
          <span className="font-bold text-neutral-800">
            +91 {shown ? `${shown.slice(0, 5)} ${shown.slice(5)}` : '98765 43210'}
          </span>
        </p>
      </div>

      <div className="mt-7 flex justify-between gap-2" role="group" aria-label="6-digit OTP">
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el
            }}
            value={digit}
            onChange={(event) => setDigit(i, event.target.value)}
            onKeyDown={(event) => handleKeyDown(i, event)}
            onFocus={(event) => event.target.select()}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            aria-label={`OTP digit ${i + 1}`}
            className={`h-[58px] w-full min-w-0 rounded-[1.1rem] bg-white text-center text-[22px] font-extrabold text-neutral-900 outline-none ring-1 ring-black/[0.06] shadow-[0_14px_26px_-20px_rgba(23,24,26,0.5)] transition focus:ring-2 focus:ring-accent/60 ${
              digit ? 'ring-accent/35' : ''
            }`}
          />
        ))}
      </div>

      <div className="mt-4 text-center">
        {seconds > 0 ? (
          <p className="text-[12px] font-semibold text-neutral-500" aria-live="polite">
            Resend in <span className="font-extrabold tabular-nums text-neutral-800">{mm}:{ss}</span>
          </p>
        ) : (
          <button
            type="button"
            onClick={resend}
            className="rounded-full px-4 py-1.5 text-[12px] font-extrabold text-accent transition hover:underline active:scale-95"
          >
            Resend OTP
          </button>
        )}
      </div>

      <div className="mt-6">
        <PrimaryButton onClick={onNext} disabled={!filled}>
          Verify OTP
          <ArrowRight className="h-4 w-4" />
        </PrimaryButton>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="mx-auto mt-auto block rounded-full px-4 py-2 text-[12px] font-bold text-neutral-400 transition hover:text-neutral-700 active:scale-95"
      >
        Skip
      </button>
    </div>
  )
}

/* ---------- 4. Allow Location Access ---------- */
function LocationScreen({ onNext, onSkip }) {
  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-canvas px-6 pb-8 pt-4">
      <div className="flex justify-end">
        <SkipLink onClick={onSkip} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <span className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-accent/30" />
          <span
            className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-400/30"
            style={{ animationDelay: '0.7s' }}
          />
          <span className="absolute h-32 w-32 rounded-full bg-white ring-1 ring-black/[0.04] shadow-[0_20px_40px_-22px_rgba(23,24,26,0.45)]" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-white shadow-[0_20px_32px_-12px_rgba(91,77,245,0.95)]">
            <MapPin className="h-9 w-9" strokeWidth={2.2} />
          </span>
        </div>

        <h1 className="mt-5 text-[26px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Allow Location Access
        </h1>
        <p className="mt-2 max-w-[290px] text-[12.5px] font-medium leading-relaxed text-neutral-500">
          Enable location to find nearby stores and deliver your order in under 10 minutes.
        </p>

        <div className="mt-5 flex w-full max-w-[300px] items-center gap-2.5 rounded-[1.3rem] bg-white p-3 text-left ring-1 ring-black/[0.04] shadow-[0_16px_30px_-22px_rgba(23,24,26,0.5)]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15">
            <MapPin className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-extrabold text-neutral-900">
              HOME - 1122 block, hyderabad
            </p>
            <p className="text-[10.5px] font-semibold text-emerald-600">Delivery in 10 minutes</p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <PrimaryButton onClick={onNext}>
          <LocateFixed className="h-[18px] w-[18px]" />
          Use Current Location
        </PrimaryButton>
        <SecondaryButton onClick={onNext}>
          <PencilLine className="h-4 w-4" />
          Enter Manually
        </SecondaryButton>
        <button
          type="button"
          onClick={onSkip}
          className="mx-auto block rounded-full px-4 py-2 text-[12px] font-bold text-neutral-400 transition hover:text-neutral-700 active:scale-95"
        >
          Skip
        </button>
      </div>
    </div>
  )
}

/* ---------- 5. Stay Updated (Notifications) ---------- */
function NotifyScreen({ onNext, onSkip }) {
  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-canvas px-6 pb-8 pt-4">
      <div className="flex justify-end">
        <SkipLink onClick={onSkip} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <span className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-400/35" />
          <span
            className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-accent/25"
            style={{ animationDelay: '0.7s' }}
          />
          <span className="absolute h-32 w-32 rounded-full bg-white ring-1 ring-black/[0.04] shadow-[0_20px_40px_-22px_rgba(23,24,26,0.45)]" />
          <span
            className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_20px_32px_-12px_rgba(16,185,129,0.95)]"
            style={{ animation: 'softBounce 1.8s ease-in-out infinite' }}
          >
            <Bell className="h-9 w-9" strokeWidth={2.2} />
            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
          </span>
        </div>

        <h1 className="mt-5 text-[26px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Stay Updated!
        </h1>
        <p className="mt-2 max-w-[290px] text-[12.5px] font-medium leading-relaxed text-neutral-500">
          Allow notifications for live order updates, delivery alerts and fresh offers made for you.
        </p>

        <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2 text-left">
          {['Live order and delivery updates', 'Offers on your favourite items', 'Smart savings alerts'].map(
            (line) => (
              <div
                key={line}
                className="flex items-center gap-2 rounded-[1.1rem] bg-white px-3 py-2.5 text-[11.5px] font-semibold text-neutral-700 ring-1 ring-black/[0.04] shadow-[0_14px_26px_-22px_rgba(23,24,26,0.5)]"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {line}
              </div>
            ),
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        <PrimaryButton onClick={onNext}>Allow Notifications</PrimaryButton>
        <SecondaryButton onClick={onNext}>Maybe Later</SecondaryButton>
        <button
          type="button"
          onClick={onSkip}
          className="mx-auto block rounded-full px-4 py-2 text-[12px] font-bold text-neutral-400 transition hover:text-neutral-700 active:scale-95"
        >
          Skip
        </button>
      </div>
    </div>
  )
}

/* ---------- 6. You're All Set ---------- */
function DoneScreen({ onNext }) {
  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-canvas px-6 pb-8 pt-4">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex h-48 w-48 items-center justify-center">
          <span className="absolute h-40 w-40 rounded-full bg-emerald-100/70 blur-xl" />
          <span className="animate-pulse-ring absolute h-28 w-28 rounded-full bg-emerald-400/35" />
          <span className="animate-pop relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white ring-8 ring-white shadow-[0_26px_44px_-16px_rgba(16,185,129,0.95)]">
            <Check className="h-14 w-14" strokeWidth={3.2} />
          </span>
        </div>

        <h1 className="mt-6 text-[28px] font-extrabold leading-tight tracking-tight text-neutral-900">
          You&apos;re All Set!
        </h1>
        <p className="mt-2 max-w-[270px] text-[13px] font-medium leading-relaxed text-neutral-500">
          Let&apos;s start your smart shopping experience
        </p>
      </div>

      <PrimaryButton onClick={onNext}>
        Go to Home
        <ArrowRight className="h-4 w-4" />
      </PrimaryButton>
    </div>
  )
}

export default function Onboarding({ onFinish }) {
  const [step, setStep] = useState('splash')
  const [phone, setPhone] = useState('')
  const index = STEPS.indexOf(step)

  const go = (next) => setStep(next)

  return (
    <div className="absolute inset-0 z-[90] overflow-hidden bg-canvas" role="dialog" aria-label="QuickAI welcome">
      {index > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[74px] z-10 flex justify-center gap-1.5">
          {STEPS.slice(1).map((name, i) => (
            <span
              key={name}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i + 1 === index ? 'w-5 bg-accent' : i + 1 < index ? 'w-1.5 bg-accent/50' : 'w-1.5 bg-neutral-300'
              }`}
            />
          ))}
        </div>
      )}

      <div key={step} className="animate-fade-in h-full w-full">
        {step === 'splash' && (
          <SplashScreen onNext={() => go('welcome')} onSkip={onFinish} />
        )}
        {step === 'welcome' && (
          <WelcomeScreen
            phone={phone}
            setPhone={setPhone}
            onNext={() => go('otp')}
            onSocial={() => go('location')}
            onBack={() => go('splash')}
            onSkip={onFinish}
          />
        )}
        {step === 'otp' && (
          <OtpScreen
            phone={phone}
            onNext={() => go('location')}
            onBack={() => go('welcome')}
            onSkip={onFinish}
          />
        )}
        {step === 'location' && (
          <LocationScreen onNext={() => go('notify')} onSkip={onFinish} />
        )}
        {step === 'notify' && (
          <NotifyScreen onNext={() => go('done')} onSkip={onFinish} />
        )}
        {step === 'done' && <DoneScreen onNext={onFinish} />}
      </div>
    </div>
  )
}
