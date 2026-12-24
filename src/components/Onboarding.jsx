import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  LocateFixed,
  MapPin,
  MessageSquareText,
  PencilLine,
} from 'lucide-react'
import BrandedBag from './BrandedBag'
import ProductImage from './ProductImage'
import { AppleIcon, GoogleIcon } from './BrandIcons'
import { ITEMS_BY_ID } from '../data/items'

const STEPS = ['splash', 'otp', 'location', 'notify', 'done']
const OTP_LENGTH = 4
const RESEND_SECONDS = 27

const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)'
const DROP_START = 480
const DROP_STAGGER = 97 // 480ms … 1159ms for 8 items
const DROP_DURATION = 430
const CARD_DELAY = 1350

const SPLASH_ITEMS = [
  { id: 'tomatoes', x: -90, y: 214, size: 58, rot: -14 },
  { id: 'onions', x: 78, y: 198, size: 54, rot: 12 },
  { id: 'bread', x: -46, y: 152, size: 62, rot: 10 },
  { id: 'milk', x: 42, y: 144, size: 54, rot: -8 },
  { id: 'eggs', x: -100, y: 172, size: 52, rot: 14 },
  { id: 'paneer', x: 104, y: 230, size: 50, rot: -12 },
  { id: 'coffee', x: -12, y: 178, size: 54, rot: 8 },
  { id: 'rice', x: 24, y: 222, size: 56, rot: -10 },
]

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

/* ---------- 1. Animated Splash + glass auth card ---------- */
function SplashScreen({ phone, setPhone, onOtp, onSocial, onGuest }) {
  const digits = phone.replace(/\D/g, '').slice(0, 10)
  const valid = digits.length === 10

  const [reduceMotion] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )

  const glowRef = useRef(null)
  const quickRef = useRef(null)
  const aiRef = useRef(null)
  const bagRiseRef = useRef(null)
  const bagBounceRef = useRef(null)
  const dropsRef = useRef(null)
  const cardRef = useRef(null)
  const introAnims = useRef([])
  const dropAnims = useRef([])

  const cancelDrops = () => {
    dropAnims.current.forEach((anim) => anim.cancel())
    dropAnims.current = []
  }

  const runDrops = () => {
    cancelDrops()
    if (!dropsRef.current) return
    const nodes = dropsRef.current.querySelectorAll('[data-drop]')
    nodes.forEach((el, i) => {
      const delay = DROP_START + i * DROP_STAGGER
      const anim = el.animate(
        [
          { transform: 'translate3d(0, -120px, 0) scale(1.06) rotate(var(--rot))', opacity: 0 },
          { transform: 'translate3d(0, -94px, 0) scale(1.04) rotate(var(--rot))', opacity: 1, offset: 0.22 },
          { transform: 'translate3d(0, 4px, 0) scale(0.92) rotate(0deg)', opacity: 1, offset: 0.78 },
          { transform: 'translate3d(0, 28px, 0) scale(0.8) rotate(0deg)', opacity: 0 },
        ],
        { duration: DROP_DURATION, delay, easing: 'cubic-bezier(0.45, 0, 0.85, 0.5)', fill: 'both' },
      )
      dropAnims.current.push(anim)

      /* micro squash-and-stretch catch bounce on the bag, synced to landing */
      const landAt = delay + DROP_DURATION * 0.78
      const bounce = bagBounceRef.current?.animate(
        [
          { transform: 'scale(1.03, 0.96)' },
          { transform: 'scale(1, 1)' },
        ],
        { duration: 180, delay: landAt, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' },
      )
      if (bounce) dropAnims.current.push(bounce)
    })
  }

  useLayoutEffect(() => {
    if (reduceMotion) return undefined

    const glow = glowRef.current
    const quick = quickRef.current
    const ai = aiRef.current
    const bagRise = bagRiseRef.current
    const card = cardRef.current

    if (glow) {
      introAnims.current.push(
        glow.animate(
          [
            { opacity: 0, transform: 'translate(-50%, -50%) scale(0.72)' },
            { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          ],
          { duration: 300, delay: 0, easing: EXPO, fill: 'both' },
        ),
      )
    }
    if (quick) {
      introAnims.current.push(
        quick.animate(
          [
            { transform: 'translateX(-72%) scaleX(0.86)', opacity: 0 },
            { transform: 'translateX(0) scaleX(0.86)', opacity: 1 },
          ],
          { duration: 900, delay: 120, easing: EXPO, fill: 'both' },
        ),
      )
    }
    if (ai) {
      introAnims.current.push(
        ai.animate(
          [
            { transform: 'translateX(72%) scaleX(0.86)', opacity: 0 },
            { transform: 'translateX(0) scaleX(0.86)', opacity: 1 },
          ],
          { duration: 900, delay: 180, easing: EXPO, fill: 'both' },
        ),
      )
    }
    if (bagRise) {
      introAnims.current.push(
        bagRise.animate(
          [
            { transform: 'translateY(120px) rotate(-4deg)', opacity: 0 },
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
          ],
          { duration: 750, delay: 200, easing: EXPO, fill: 'both' },
        ),
      )
    }
    if (card) {
      introAnims.current.push(
        card.animate(
          [
            { transform: 'translateY(28px)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 480, delay: CARD_DELAY, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'both' },
        ),
      )
    }

    runDrops()

    return () => {
      introAnims.current.forEach((anim) => anim.cancel())
      introAnims.current = []
      cancelDrops()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion])

  const replay = () => {
    if (reduceMotion) return
    /* bag wobble + grocery drop sequence */
    if (bagBounceRef.current) {
      const wobble = bagBounceRef.current.animate(
        [
          { transform: 'rotate(0deg) scale(1, 1)' },
          { transform: 'rotate(-3deg) scale(1.02, 0.98)' },
          { transform: 'rotate(2.5deg) scale(1, 1)' },
          { transform: 'rotate(0deg) scale(1, 1)' },
        ],
        { duration: 420, easing: 'ease-in-out', fill: 'none' },
      )
      dropAnims.current.push(wobble)
    }
    runDrops()
  }

  return (
    <div
      className="relative isolate h-full w-full overflow-hidden"
      style={{
        '--bg-top': '#F7F5F2',
        '--bg-mid': '#ECE3D6',
        '--bg-bottom': '#E0D3C0',
        '--emerald': '#10B981',
        '--emerald-dark': '#059669',
        '--ink': '#1C1917',
        '--muted': '#57534E',
        background: 'linear-gradient(180deg, var(--bg-top) 0%, var(--bg-mid) 52%, var(--bg-bottom) 100%)',
      }}
    >
      {/* radial center glow behind the bag */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[300px] z-0 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.26) 0%, rgba(255,255,255,0.55) 38%, rgba(255,255,255,0) 70%)',
        }}
      />

      {/* z-1: giant QUICK word half, upper-left behind the bag */}
      <div
        ref={quickRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10px] top-[62px] z-[1] select-none font-league text-[172px] uppercase leading-[0.8] text-[color:var(--ink)]"
        style={{ transform: 'scaleX(0.86)', transformOrigin: 'left center', letterSpacing: '0.01em' }}
      >
        QUICK
      </div>

      {/* z-2: subtle dark inner shadow rim behind items */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[232px] z-[2] h-[124px] w-[236px] -translate-x-1/2 rounded-[50%]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(45,28,12,0.42) 0%, rgba(45,28,12,0.18) 55%, rgba(45,28,12,0) 76%)',
          filter: 'blur(10px)',
        }}
      />

      {/* z-3: falling grocery items, clipped above the lower rim */}
      <div
        ref={dropsRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{ clipPath: 'inset(-120vh 0 38% 0)', WebkitClipPath: 'inset(-120vh 0 38% 0)' }}
      >
        {SPLASH_ITEMS.map((entry) => {
          const item = ITEMS_BY_ID[entry.id]
          if (!item) return null
          return (
            <div
              key={entry.id}
              data-drop={entry.id}
              className="absolute"
              style={{
                left: `calc(50% + ${entry.x}px - ${entry.size / 2}px)`,
                top: `${entry.y}px`,
                width: entry.size,
                height: entry.size,
                '--rot': `${entry.rot}deg`,
                filter: 'drop-shadow(0 14px 18px rgba(45,28,12,0.20))',
              }}
            >
              <ProductImage
                src={item.image}
                alt={item.name}
                emoji={item.emoji}
                badgeClassName={item.badge}
                className="h-full w-full"
                emojiClassName="text-3xl"
              />
            </div>
          )
        })}
      </div>

      {/* z-4: main bag, centered (~250px) */}
      <div className="absolute left-1/2 top-[176px] z-[4] h-[250px] w-[250px] -translate-x-1/2">
        <div ref={bagRiseRef} className="h-full w-full">
          <button
            type="button"
            onClick={replay}
            aria-label="Replay bag and grocery drop animation"
            className="block h-full w-full cursor-pointer bg-transparent"
          >
            <div ref={bagBounceRef} className="h-full w-full" style={{ transformOrigin: '50% 78%' }}>
              <BrandedBag
                alt="QuickAI Bag"
                className="h-full w-full"
                imgClassName="drop-shadow-[0_26px_26px_rgba(45,28,12,0.22)]"
              />
            </div>
          </button>
        </div>
      </div>

      {/* z-5: giant AI word half in emerald, lower-right overlapping bag corner */}
      <div
        ref={aiRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6px] top-[266px] z-[5] select-none font-league text-[172px] uppercase leading-[0.8] text-[color:var(--emerald)]"
        style={{ transform: 'scaleX(0.86)', transformOrigin: 'right center', letterSpacing: '0.01em' }}
      >
        AI
      </div>

      {/* z-6: top brand mark */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[6] flex items-center justify-center gap-2.5 pt-5">
        <span className="relative flex h-9 w-9 items-center justify-center">
          <span
            className="absolute inset-0 rounded-full bg-emerald-400/60 blur-md"
            aria-hidden="true"
          />
          <img
            src="/images/ai-avatar.png"
            alt=""
            draggable={false}
            className="relative h-9 w-9 rounded-full object-cover ring-2 ring-white/80 shadow-[0_8px_18px_-8px_rgba(16,185,129,0.9)]"
          />
        </span>
        <span className="font-manrope text-[20px] font-extrabold tracking-tight text-[color:var(--ink)]">
          QuickAI
        </span>
      </div>

      {/* z-6: bottom glassmorphism auth card */}
      <div ref={cardRef} className="absolute inset-x-0 bottom-0 z-[6]">
        <div
          className="rounded-t-[28px] border border-b-0 border-white/85 px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4 shadow-[0_-18px_50px_-24px_rgba(45,28,12,0.35)] sm:rounded-[28px] sm:border-b"
          style={{
            background: 'rgba(255,255,255,0.72)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
        >
          <p className="text-center font-manrope text-[13px] font-medium leading-snug text-[color:var(--muted)]">
            Groceries in 10 minutes. Powered by AI.
          </p>

          {/* primary row: phone input + Continue with OTP */}
          <div className="mt-3 flex items-center gap-2">
            <label
              htmlFor="onboarding-phone"
              className="flex h-12 min-w-0 flex-1 items-center gap-1.5 rounded-full border bg-white px-3 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20"
              style={{ borderColor: 'rgba(28,25,23,0.12)' }}
            >
              <span className="shrink-0 font-manrope text-[13px] font-bold text-[color:var(--ink)]">+91</span>
              <input
                id="onboarding-phone"
                value={digits}
                onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="Enter phone number"
                aria-label="Phone number"
                className="h-full min-w-0 flex-1 bg-transparent font-manrope text-[13px] font-semibold tracking-wide text-[color:var(--ink)] outline-none placeholder:font-medium placeholder:text-[color:var(--muted)]"
              />
            </label>
            <button
              type="button"
              onClick={onOtp}
              disabled={!valid}
              className="h-12 shrink-0 whitespace-nowrap rounded-full bg-[color:var(--emerald)] px-4 font-manrope text-[12px] font-bold text-white shadow-[0_14px_26px_-12px_rgba(16,185,129,0.9)] transition hover:scale-[1.03] hover:bg-[color:var(--emerald-dark)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100 disabled:hover:bg-[color:var(--emerald)]"
              style={{ borderRadius: 99 }}
            >
              Continue with OTP
            </button>
          </div>

          {/* hairline divider with OR */}
          <div className="mt-3 flex items-center gap-3">
            <span className="h-px flex-1 bg-[rgba(28,25,23,0.12)]" />
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-[0.18em] text-[#57534E]">
              OR
            </span>
            <span className="h-px flex-1 bg-[rgba(28,25,23,0.12)]" />
          </div>

          {/* secondary row: Google + Apple */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSocial}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-black/[0.08] bg-white/85 font-manrope text-[12.5px] font-bold text-[#1C1917] shadow-sm transition hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <GoogleIcon className="h-[18px] w-[18px]" />
              Google
            </button>
            <button
              type="button"
              onClick={onSocial}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-black/[0.08] bg-white/85 font-manrope text-[12.5px] font-bold text-[#1C1917] shadow-sm transition hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <AppleIcon className="h-[18px] w-[18px]" />
              Apple
            </button>
          </div>

          <button
            type="button"
            onClick={onGuest}
            className="mx-auto mt-3 block font-manrope text-[12px] font-medium text-[#57534E] underline-offset-2 transition hover:underline active:scale-95"
          >
            Browse as Guest
          </button>
        </div>
      </div>

      {/* paper noise overlay (inline feTurbulence) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[7] h-full w-full opacity-[0.045]"
      >
        <filter id="splash-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#splash-noise)" />
      </svg>
    </div>
  )
}

/* ---------- 2. Enter OTP ---------- */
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

/* ---------- 3. Allow Location Access ---------- */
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

/* ---------- 4. Stay Updated (Notifications) ---------- */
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

/* ---------- 5. You're All Set ---------- */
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
          <SplashScreen
            phone={phone}
            setPhone={setPhone}
            onOtp={() => go('otp')}
            onSocial={() => go('location')}
            onGuest={onFinish}
          />
        )}
        {step === 'otp' && (
          <OtpScreen
            phone={phone}
            onNext={() => go('location')}
            onBack={() => go('splash')}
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
