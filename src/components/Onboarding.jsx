import { useEffect, useRef, useState } from 'react'
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  LocateFixed,
  MapPin,
  MessageSquareText,
  PencilLine,
  Zap,
} from 'lucide-react'
import BrandedBag from './BrandedBag'
import ProductImage from './ProductImage'
import { ITEMS_BY_ID } from '../data/items'

const STEPS = ['splash', 'welcome', 'otp', 'location', 'notify', 'done']
const OTP_LENGTH = 4
const RESEND_SECONDS = 27

function BrandMark({ size = 'md' }) {
  const big = size === 'lg'
  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_12px_22px_-10px_rgba(16,185,129,0.95)] ${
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
      className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 text-[13.5px] font-bold text-white shadow-[0_22px_40px_-16px_rgba(16,185,129,0.95)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
      className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full border border-stone-200/60 bg-white/80 px-5 text-[13px] font-bold text-neutral-800 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 active:scale-[0.98]"
    >
      {children}
    </button>
  )
}

function SplashBag() {
  return (
    <div className="relative h-[300px] w-[300px]">
      {/* soft ambient contact shadow that blends into the canvas */}
      <span className="absolute bottom-8 left-1/2 h-10 w-56 -translate-x-1/2 rounded-[50%] bg-neutral-900/20 blur-2xl" />
      <span className="absolute bottom-6 left-1/2 h-5 w-36 -translate-x-1/2 rounded-[50%] bg-emerald-900/15 blur-lg" />
      <div className="animate-float absolute inset-0 flex items-center justify-center">
        <BrandedBag
          alt="QuickAI Bag"
          className="h-full w-full"
          imgClassName="drop-shadow-[0_26px_26px_rgba(23,24,26,0.16)]"
        />
      </div>
    </div>
  )
}

function SkipLink({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full px-3 py-1.5 text-[12px] font-bold text-stone-600 transition hover:text-neutral-900 active:scale-95"
    >
      Skip
    </button>
  )
}

function BackButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
    >
      <ArrowLeft className="h-[18px] w-[18px]" />
    </button>
  )
}

/* ---------- 1. Splash ---------- */
function SplashScreen({ onNext, onSkip }) {
  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto px-6 pb-8 pt-5">
      <div className="flex justify-end">
        <SkipLink onClick={onSkip} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <SplashBag />

        <BrandMark size="lg" />
        <p className="mt-3 max-w-[270px] text-[14px] font-semibold leading-snug text-stone-600">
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
          className="mx-auto block rounded-full px-4 py-1.5 text-[12px] font-bold text-stone-600 transition hover:text-neutral-900 active:scale-95"
        >
          Skip
        </button>
      </div>
    </div>
  )
}

/* ---------- 2. Welcome / Login ---------- */
const HERO_TILES = [
  { id: 'milk', span: 'row-span-2' },
  { id: 'bread', span: '' },
  { id: 'coffee', span: '' },
  { id: 'eggs', span: '' },
  { id: 'chips', span: '' },
]

function WelcomeHero() {
  return (
    <div className="relative mx-auto mt-2 h-[250px] w-full max-w-[330px]" aria-hidden="true">
      {/* soft bento grid of 3D grocery items */}
      <div
        className="grid h-[168px] grid-cols-3 grid-rows-2 gap-2.5"
        style={{
          maskImage: 'linear-gradient(to bottom, black 38%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 38%, transparent 100%)',
        }}
      >
        {HERO_TILES.map((tile, i) => {
          const item = ITEMS_BY_ID[tile.id]
          if (!item) return null
          return (
            <div
              key={tile.id}
              className={`bento-card flex items-center justify-center rounded-2xl bg-gradient-to-br ${item.tint} ${tile.span}`}
            >
              <div
                className="h-[76%] w-[76%] -rotate-3"
                style={{ animation: `floatSoft ${4.4 + (i % 3) * 0.6}s ease-in-out ${i * 0.2}s infinite` }}
              >
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  emoji={item.emoji}
                  badgeClassName={item.badge}
                  className="h-full w-full"
                  emojiClassName="text-3xl"
                  imgClassName="drop-shadow-[0_10px_10px_rgba(23,24,26,0.16)]"
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* grid fades into the QuickAI bag logo */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F3F0EA] via-[#F3F0EA]/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <div className="relative h-[138px] w-[138px]">
          <span className="absolute bottom-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-[50%] bg-neutral-900/20 blur-xl" />
          <div className="animate-float relative h-full w-full">
            <BrandedBag
              alt="QuickAI Bag"
              className="h-full w-full"
              imgClassName="drop-shadow-[0_16px_16px_rgba(23,24,26,0.15)]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function WelcomeScreen({ phone, setPhone, onNext, onSocial, onBack, onSkip }) {
  const digits = phone.replace(/\D/g, '').slice(0, 10)
  const valid = digits.length === 10

  return (
    <div className="no-scrollbar relative flex h-full flex-col overflow-y-auto px-6 pb-8 pt-4">
      <div className="flex items-center justify-between">
        <BackButton onClick={onBack} />
        <button
          type="button"
          onClick={onSkip}
          className="glass-pill rounded-full px-4 py-2 text-[11.5px] font-bold text-stone-700 shadow-sm transition hover:text-neutral-900 active:scale-95"
        >
          Skip login
        </button>
      </div>

      <WelcomeHero />

      <div className="mt-1 text-center">
        <h1 className="text-[25px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Welcome to QuickAI
        </h1>
        <p className="mt-1.5 text-[12px] font-medium leading-relaxed text-stone-600">
          Sign in to shop fresh picks, snacks and daily needs at your door.
        </p>
      </div>

      <div className="mt-5">
        <label htmlFor="onboarding-phone" className="text-[11.5px] font-bold text-neutral-700">
          Enter your mobile number
        </label>
        <div className="bento-card mt-2 flex h-[54px] items-center gap-2 rounded-2xl px-3 focus-within:border-emerald-500/45 focus-within:ring-2 focus-within:ring-emerald-500/25">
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
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-bold tracking-wide text-neutral-900 outline-none placeholder:font-medium placeholder:text-stone-600"
          />
        </div>

        <div className="mt-4">
          <PrimaryButton onClick={onNext} disabled={!valid}>
            Quick login with OTP
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </div>
      </div>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-stone-300/80" />
        <span className="text-[10.5px] font-extrabold tracking-[0.2em] text-stone-600">OR</span>
        <span className="h-px flex-1 bg-stone-300/80" />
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
    </div>
  )
}

/* ---------- 3. Enter OTP ---------- */
function OtpScreen({ phone, onNext, onBack, onSkip }) {
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''))
  const [seconds, setSeconds] = useState(RESEND_SECONDS)
  const [smsToast, setSmsToast] = useState(null)
  const [smsTick, setSmsTick] = useState(0)
  const inputs = useRef([])

  const shown = phone.replace(/\D/g, '').slice(0, 10)
  const phoneLabel = shown ? `+91 ${shown.slice(0, 5)} ${shown.slice(5)}` : '+91 98765 43210'

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  /* SMS confirmation toast on entry and after each resend */
  useEffect(() => {
    setSmsToast({ id: Date.now(), text: `OTP sent via SMS to ${phoneLabel}` })
    const timer = setTimeout(() => setSmsToast(null), 3400)
    return () => clearTimeout(timer)
  }, [smsTick, phoneLabel])

  const filled = otp.every((d) => d !== '')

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
    setSmsTick((t) => t + 1)
    inputs.current[0]?.focus()
  }

  return (
    <div className="no-scrollbar relative flex h-full flex-col overflow-y-auto px-6 pb-8 pt-4">
      <div className="flex items-center justify-between">
        <BackButton onClick={onBack} />
        <SkipLink onClick={onSkip} />
      </div>

      <div className="mt-8">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Enter OTP
        </h1>
        <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-stone-600">
          We sent a 4-digit code by SMS to{' '}
          <span className="font-bold text-neutral-800">{phoneLabel}</span>
        </p>
        {/* SMS confirmation toast */}
        <div className="mt-3 flex h-9 items-center justify-center">
          {smsToast && (
            <div
              key={smsToast.id}
              role="status"
              className="animate-rise flex max-w-[310px] items-center gap-2 rounded-full bg-neutral-900/95 px-4 py-2 text-[11px] font-bold text-white shadow-[0_16px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur"
            >
              <MessageSquareText className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="truncate">{smsToast.text}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3" role="group" aria-label="4-digit OTP">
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
            className={`h-[64px] w-full min-w-0 rounded-2xl border bg-white/80 text-center text-[24px] font-extrabold text-neutral-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 ${
              digit ? 'border-emerald-500/60 bg-emerald-50/70' : 'border-stone-200/70'
            }`}
          />
        ))}
      </div>

      <div className="mt-5 text-center">
        {seconds > 0 ? (
          <p className="text-[12px] font-semibold text-stone-600" aria-live="polite">
            Resend OTP in <span className="font-extrabold tabular-nums text-neutral-800">{seconds}s</span>
          </p>
        ) : (
          <button
            type="button"
            onClick={resend}
            className="rounded-full px-4 py-1.5 text-[12px] font-extrabold text-emerald-700 transition hover:underline active:scale-95"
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
        className="mx-auto mt-auto block rounded-full px-4 py-2 text-[12px] font-bold text-stone-600 transition hover:text-neutral-900 active:scale-95"
      >
        Skip
      </button>
    </div>
  )
}

/* ---------- 4. Allow Location Access ---------- */
function LocationScreen({ onNext, onSkip }) {
  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto px-6 pb-8 pt-4">
      <div className="flex justify-end">
        <SkipLink onClick={onSkip} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <span className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-400/30" />
          <span
            className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-300/30"
            style={{ animationDelay: '0.7s' }}
          />
          <span className="bento-card absolute h-32 w-32 rounded-full" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_20px_32px_-12px_rgba(16,185,129,0.95)]">
            <MapPin className="h-9 w-9" strokeWidth={2.2} />
          </span>
        </div>

        <h1 className="mt-5 text-[26px] font-extrabold leading-tight tracking-tight text-neutral-900">
          Allow Location Access
        </h1>
        <p className="mt-2 max-w-[290px] text-[12.5px] font-medium leading-relaxed text-stone-600">
          Enable location to find nearby stores and deliver your order in under 10 minutes.
        </p>

        <div className="bento-card mt-5 flex w-full max-w-[300px] items-center gap-2.5 rounded-2xl p-3 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/15">
            <MapPin className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-extrabold text-neutral-900">
              HOME - 1122 block, hyderabad
            </p>
            <p className="text-[10.5px] font-semibold text-emerald-700">Delivery in 10 minutes</p>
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
          className="mx-auto block rounded-full px-4 py-2 text-[12px] font-bold text-stone-600 transition hover:text-neutral-900 active:scale-95"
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
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto px-6 pb-8 pt-4">
      <div className="flex justify-end">
        <SkipLink onClick={onSkip} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <span className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-400/35" />
          <span
            className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-300/25"
            style={{ animationDelay: '0.7s' }}
          />
          <span className="bento-card absolute h-32 w-32 rounded-full" />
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
        <p className="mt-2 max-w-[290px] text-[12.5px] font-medium leading-relaxed text-stone-600">
          Allow notifications for live order updates, delivery alerts and fresh offers made for you.
        </p>

        <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2 text-left">
          {['Live order and delivery updates', 'Offers on your favourite items', 'Smart savings alerts'].map(
            (line) => (
              <div
                key={line}
                className="bento-card flex items-center gap-2 rounded-2xl px-3 py-2.5 text-[11.5px] font-semibold text-neutral-700"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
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
          className="mx-auto block rounded-full px-4 py-2 text-[12px] font-bold text-stone-600 transition hover:text-neutral-900 active:scale-95"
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
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto px-6 pb-8 pt-4">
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
        <p className="mt-2 max-w-[270px] text-[13px] font-medium leading-relaxed text-stone-600">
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
    <div className="paper-bg absolute inset-0 z-[90] overflow-hidden" role="dialog" aria-label="QuickAI welcome">
      {index > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[74px] z-10 flex justify-center gap-1.5">
          {STEPS.slice(1).map((name, i) => (
            <span
              key={name}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i + 1 === index ? 'w-5 bg-emerald-500' : i + 1 < index ? 'w-1.5 bg-emerald-500/50' : 'w-1.5 bg-stone-300'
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
