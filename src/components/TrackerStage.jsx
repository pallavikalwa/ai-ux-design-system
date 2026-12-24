import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  Bike,
  Check,
  ChevronDown,
  Clock,
  Home,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  PhoneOff,
  Send,
  ShoppingBag,
  Star,
  Store,
  X,
} from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

const ROUTE = [
  [66, 170],
  [66, 118],
  [152, 118],
  [152, 66],
  [262, 66],
  [262, 42],
  [302, 42],
]

function pointAt(route, t) {
  const segs = []
  let total = 0
  for (let i = 1; i < route.length; i += 1) {
    const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1])
    segs.push(d)
    total += d
  }
  let target = Math.max(0, Math.min(1, t)) * total
  for (let i = 0; i < segs.length; i += 1) {
    if (target <= segs[i] || i === segs.length - 1) {
      const k = segs[i] === 0 ? 0 : Math.min(1, target / segs[i])
      return [
        route[i][0] + (route[i + 1][0] - route[i][0]) * k,
        route[i][1] + (route[i + 1][1] - route[i][1]) * k,
      ]
    }
    target -= segs[i]
  }
  return route[route.length - 1]
}

function LiveMap({ progress, chip, moving, arrived }) {
  const rider = useMemo(() => pointAt(ROUTE, progress), [progress])
  const line = ROUTE.map((p) => p.join(',')).join(' ')
  const routeDots = ROUTE.map((p) => p.join(',')).join(' ')

  return (
    <section className="relative mt-4 h-[218px] overflow-hidden rounded-[1.9rem] bg-[#E6EFE8] ring-1 ring-black/[0.05] shadow-[0_20px_40px_-26px_rgba(23,24,26,0.5)]">
      {/* stylised map */}
      <svg viewBox="0 0 375 218" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect width="375" height="218" fill="#E9F1EA" />
        {/* city blocks */}
        <rect x="18" y="22" width="88" height="58" rx="10" fill="#F1F4EE" />
        <rect x="196" y="12" width="150" height="40" rx="10" fill="#F1F4EE" />
        <rect x="196" y="96" width="70" height="46" rx="10" fill="#F1F4EE" />
        <rect x="290" y="96" width="70" height="46" rx="10" fill="#F1F4EE" />
        <rect x="18" y="150" width="22" height="46" rx="8" fill="#F1F4EE" />
        <rect x="196" y="160" width="150" height="42" rx="10" fill="#F1F4EE" />
        {/* park */}
        <circle cx="318" cy="176" r="22" fill="#CFE8D3" />
        <circle cx="300" cy="50" r="0" fill="none" />
        {/* roads */}
        <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
          <path d="M0 104 H375" strokeWidth="16" />
          <path d="M138 0 V218" strokeWidth="14" />
          <path d="M248 0 V132" strokeWidth="12" />
          <path d="M0 146 H375" strokeWidth="10" />
        </g>
        <g stroke="#D9E4DB" strokeWidth="1" strokeDasharray="4 6" fill="none">
          <path d="M0 104 H375" />
          <path d="M138 0 V218" />
        </g>
        {/* route line */}
        <polyline points={line} fill="none" stroke="#10B981" strokeOpacity="0.22" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <polyline
          points={line}
          fill="none"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 9"
          className={moving ? 'map-route-dash' : ''}
        />
        {/* street labels */}
        <g fill="#93A79A" fontSize="8" fontWeight="700" fontFamily="Inter, sans-serif">
          <text x="176" y="99">Gachibowli Road</text>
          <text x="228" y="150">Street 12</text>
        </g>
        <polyline points={routeDots} fill="none" stroke="none" />
      </svg>

      {/* hub marker */}
      <div
        className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
        style={{ left: `${(ROUTE[0][0] / 375) * 100}%`, top: `${(ROUTE[0][1] / 218) * 100}%` }}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white ring-[3px] ring-white shadow-[0_10px_18px_-6px_rgba(16,185,129,0.9)]">
          <Store className="h-4 w-4" />
        </span>
        <span className="mt-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[8.5px] font-extrabold text-emerald-700 shadow-sm backdrop-blur">
          QuickAI Hub
        </span>
      </div>

      {/* destination pin */}
      <div
        className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
        style={{ left: `${(ROUTE[ROUTE.length - 1][0] / 375) * 100}%`, top: `${(ROUTE[ROUTE.length - 1][1] / 218) * 100}%` }}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white ring-[3px] ring-white shadow-[0_10px_18px_-6px_rgba(16,185,129,0.9)]">
          <Home className="h-4 w-4" />
        </span>
        <span className="mt-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[8.5px] font-extrabold text-emerald-700 shadow-sm backdrop-blur">
          Home
        </span>
      </div>

      {/* moving rider marker */}
      <div
        className="absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-linear"
        style={{ left: `${(rider[0] / 375) * 100}%`, top: `${(rider[1] / 218) * 100}%` }}
        aria-label="Ramu rider location"
      >
        {moving && <span className="animate-pulse-ring absolute inset-0 rounded-full bg-accent/45" />}
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-white ring-[3px] ring-white shadow-[0_12px_20px_-6px_rgba(16,185,129,0.95)]">
          {arrived ? <BadgeCheck className="h-4 w-4" /> : <Bike className="h-4 w-4" />}
        </span>
      </div>

      {/* live status chip */}
      <div className="absolute left-3 top-3 z-30 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 text-[10px] font-extrabold text-neutral-700 ring-1 ring-black/5 shadow-[0_10px_18px_-12px_rgba(23,24,26,0.5)] backdrop-blur">
        <span className={`h-1.5 w-1.5 rounded-full bg-accent ${moving ? 'animate-pulse' : ''}`} />
        {chip}
      </div>
      <span className="absolute right-3 top-3 z-30 rounded-full bg-white/90 px-2 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-500/15 shadow-sm backdrop-blur">
        Live map
      </span>
    </section>
  )
}

function StepIcon({ icon: Icon }) {
  return <Icon className="h-4 w-4" />
}

const STEP_META = [
  { label: 'Order Confirmed', icon: BadgeCheck },
  { label: 'Packing your 3D bag', icon: Package },
  { label: 'Out for Delivery', icon: Bike },
  { label: 'Arrived at your doorstep', icon: MapPin },
]

export default function TrackerStage({ order, onHome, onToast, onBack }) {
  const [phase, setPhase] = useState(0) // 0 confirmed, 1 packing, 2 out, 3 arrived, 4 delivered
  const [packPct, setPackPct] = useState(0)
  const [travel, setTravel] = useState(0)
  const [dist, setDist] = useState(1.2)
  const [eta, setEta] = useState(9)
  const [summaryOpen, setSummaryOpen] = useState(false)

  const [callOpen, setCallOpen] = useState(false)
  const [callSecs, setCallSecs] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [chat, setChat] = useState([{ id: 'm0', from: 'ramu', text: 'Hi Pallavi! I have your QuickAI bag. I am on the way. 🛍️' }])
  const [draft, setDraft] = useState('')
  const [rateOpen, setRateOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [rated, setRated] = useState(0)
  const chatTimer = useRef(null)
  const chatEndRef = useRef(null)

  const totalQty = order.lines.reduce((sum, line) => sum + line.qty, 0)

  /* ---------- state machine timers ---------- */
  useEffect(() => {
    if (phase !== 0) return undefined
    const t = setTimeout(() => setPhase(1), 1800)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 1) return undefined
    const start = Date.now()
    let done
    setPackPct(0)
    const iv = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / 2600) * 100)
      setPackPct(pct)
      if (pct >= 100) {
        clearInterval(iv)
        done = setTimeout(() => setPhase(2), 400)
      }
    }, 60)
    return () => {
      clearInterval(iv)
      clearTimeout(done)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 2) return undefined
    const start = Date.now()
    let done
    setTravel(0)
    setDist(1.2)
    const iv = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / 4200)
      setTravel(t)
      setDist(Number((1.2 - t * 1.0).toFixed(1)))
      if (t >= 1) {
        clearInterval(iv)
        done = setTimeout(() => setPhase(3), 350)
      }
    }, 60)
    return () => {
      clearInterval(iv)
      clearTimeout(done)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 3) return undefined
    setEta(9)
    const iv = setInterval(() => setEta((e) => Math.max(0, e - 1)), 850)
    return () => clearInterval(iv)
  }, [phase])

  useEffect(() => {
    if (phase !== 3 || eta > 0) return undefined
    const t = setTimeout(() => setPhase(4), 600)
    return () => clearTimeout(t)
  }, [phase, eta])

  /* ---------- call timer ---------- */
  useEffect(() => {
    if (!callOpen) return undefined
    setCallSecs(0)
    const iv = setInterval(() => setCallSecs((s) => s + 1), 1000)
    return () => clearInterval(iv)
  }, [callOpen])

  useEffect(() => () => clearTimeout(chatTimer.current), [])

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ block: 'end' })
  }, [chat, chatOpen])

  const delivered = phase === 4
  const moving = phase === 2
  const arrived = phase >= 3

  const progress =
    phase <= 1 ? 0.08 + (packPct / 100) * 0.08 : phase === 2 ? 0.16 + travel * 0.72 : phase === 3 ? 0.9 : 1

  const mapChip =
    phase === 0
      ? 'Finding your store…'
      : phase === 1
        ? 'Packing your bag…'
        : phase === 2
          ? `Ramu is ${dist.toFixed(1)} km away`
          : phase === 3
            ? `Arriving · ETA ${eta}m`
            : 'Delivered to your door'

  const headerChip = delivered
    ? 'Delivered'
    : phase === 3
      ? `ETA ${eta} mins`
      : phase === 2
        ? `ETA ${Math.max(1, Math.round(2 + dist * 3))} mins`
        : 'ETA 10 mins'

  const riderStatus = delivered
    ? 'Ramu delivered your order'
    : phase === 3
      ? 'At your doorstep'
      : phase === 2
        ? `On the way · ${dist.toFixed(1)} km away`
        : phase === 1
          ? 'Packing your bag at the hub'
          : 'Assigned to your order'

  /* step 4 stays "Arriving in X mins" while the countdown runs, then becomes Delivered at 0m */
  const stepTitle = (index) => {
    if (index !== 3) return STEP_META[index].label
    if (delivered) return 'Delivered'
    if (phase === 3) return `Arriving in ${eta} ${eta === 1 ? 'min' : 'mins'}`
    return 'Arriving at your doorstep'
  }

  const stepDesc = (index) => {
    if (index === 0) return 'QuickAI received your order'
    if (index === 1) return phase === 1 ? `Packing your bag · ${Math.round(packPct)}%` : 'Your items go into your QuickAI bag'
    if (index === 2) return phase === 2 ? `Ramu is ${dist.toFixed(1)} km away` : 'Ramu picks up your bag from the hub'
    if (delivered) return 'Delivered to your doorstep'
    if (phase === 3) return `Ramu is at your door · ${eta} ${eta === 1 ? 'min' : 'mins'} left`
    return 'Ramu hands over your bag at the door'
  }

  const sendChat = (text) => {
    const value = (text || draft).trim()
    if (!value) return
    setDraft('')
    setChat((prev) => [...prev, { id: `u-${Date.now()}`, from: 'me', text: value }])
    chatTimer.current = setTimeout(() => {
      setChat((prev) => [
        ...prev,
        {
          id: `r-${Date.now()}`,
          from: 'ramu',
          text: delivered ? 'Thank you! Enjoy your fresh groceries. 😊' : 'Sure, I will do that. 👍',
        },
      ])
    }, 750)
  }

  const callTime = `${String(Math.floor(callSecs / 60)).padStart(2, '0')}:${String(callSecs % 60).padStart(2, '0')}`

  return (
    <div className="animate-slide-in-right paper-bg absolute inset-0 z-40 flex flex-col">
      <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-4 pb-28 pt-5">
        {/* header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to receipt"
              className="glass-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
            >
              <ArrowLeft className="h-[18px] w-[18px]" />
            </button>
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-700">Live tracking</p>
              <h2 className="text-[19px] font-extrabold tracking-tight text-neutral-900">Order {order.id}</h2>
            </div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-500/20 shadow-[0_10px_20px_-14px_rgba(16,185,129,0.9)]">
            <span className={`h-1.5 w-1.5 rounded-full bg-emerald-500 ${delivered ? '' : 'animate-pulse'}`} />
            {headerChip}
          </span>
        </div>

        {/* live map */}
        <LiveMap progress={progress} chip={mapChip} moving={moving} arrived={arrived} />

        {/* rider card */}
        <section className="mt-3 flex items-center gap-3 rounded-[1.6rem] bg-white px-3.5 py-3 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-[17px] font-extrabold text-white ring-2 ring-white shadow-[0_12px_22px_-10px_rgba(16,185,129,0.95)]">
            R
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white ring-2 ring-white">
              <Bike className="h-2.5 w-2.5" />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[13px] font-extrabold text-neutral-900">
              Ramu
              <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-extrabold text-amber-600 ring-1 ring-amber-500/15">
                ★ 4.9
              </span>
            </p>
            <p className="mt-0.5 truncate text-[10.5px] font-medium text-stone-600">{riderStatus}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCallOpen(true)}
              aria-label="Call Ramu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-[0_12px_20px_-10px_rgba(16,185,129,0.95)] transition active:scale-90"
            >
              <Phone className="h-[17px] w-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              aria-label="Message Ramu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-emerald-700 ring-1 ring-accent/20 transition hover:bg-accent/20 active:scale-90"
            >
              <MessageCircle className="h-[17px] w-[17px]" />
            </button>
          </div>
        </section>

        {/* live progress steps */}
        <section className="mt-3 rounded-[1.7rem] bg-white p-4 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
          <div className="flex items-center justify-between">
            <h3 className="text-[12.5px] font-extrabold tracking-tight text-neutral-900">Live order progress</h3>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-600">
              {delivered ? 'Delivered' : `Step ${Math.min(phase + 1, 4)} of 4`}
            </span>
          </div>

          <ol className="mt-3">
            {STEP_META.map((step, i) => {
              const done = delivered || i < phase
              const active = !delivered && i === phase
              const Icon = step.icon
              return (
                <li key={step.label} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < STEP_META.length - 1 && (
                    <span
                      className={`absolute left-[15px] top-8 h-[calc(100%-28px)] w-[2px] rounded-full transition-colors duration-500 ${
                        done ? 'bg-emerald-500' : 'bg-neutral-200'
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-500 ${
                      done
                        ? 'bg-emerald-500 text-white shadow-[0_8px_16px_-6px_rgba(16,185,129,0.95)]'
                        : active
                          ? 'bg-white text-emerald-700 ring-2 ring-accent shadow-[0_0_0_5px_rgba(16,185,129,0.14)]'
                          : 'bg-neutral-100 text-stone-600 ring-1 ring-black/5'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <StepIcon icon={Icon} />}
                  </span>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-[12.5px] font-bold ${done || active ? 'text-neutral-900' : 'text-stone-600'}`}>
                        {stepTitle(i)}
                      </p>
                      {active && i === 0 && (
                        <span className="animate-pop shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Now
                        </span>
                      )}
                      {active && i === 2 && (
                        <span className="animate-pop flex shrink-0 items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[9.5px] font-extrabold text-emerald-700">
                          <Bike className="h-3 w-3" />
                          Live
                        </span>
                      )}
                      {active && i === 3 && (
                        <span className="animate-pop flex shrink-0 items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[9.5px] font-extrabold tabular-nums text-white">
                          <Clock className="h-3 w-3" />
                          ETA {eta}m
                        </span>
                      )}
                      {done && <Check className="h-4 w-4 shrink-0 text-emerald-500" strokeWidth={3} />}
                    </div>
                    <p className={`mt-0.5 text-[11px] font-medium ${active ? 'text-neutral-600' : 'text-stone-600'}`}>
                      {stepDesc(i)}
                    </p>

                    {/* packing progress bar */}
                    {active && i === 1 && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-[width] duration-100 ease-linear"
                          style={{ width: `${Math.max(4, Math.round(packPct))}%` }}
                        />
                      </div>
                    )}

                    {/* ETA live ticker */}
                    {active && i === 3 && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <div className="flex flex-1 gap-1">
                          {[9, 8, 7, 6, 5, 4, 3, 2, 1].map((m) => (
                            <span
                              key={m}
                              className={`flex h-5 flex-1 items-center justify-center rounded-md text-[9px] font-extrabold tabular-nums transition-colors ${
                                m === eta
                                  ? 'bg-accent text-white'
                                  : m > eta
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'bg-neutral-100 text-neutral-300'
                              }`}
                            >
                              {m}m
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* expandable order summary */}
        <section className="mt-3 overflow-hidden rounded-[1.6rem] bg-white ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
          <button
            type="button"
            onClick={() => setSummaryOpen((v) => !v)}
            aria-expanded={summaryOpen}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-neutral-50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-extrabold text-neutral-900">Packed Bag Details</span>
              <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600">
                {totalQty} {totalQty === 1 ? 'item' : 'items'} · {formatINR(order.bill.total)} paid
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-stone-600 transition-transform ${summaryOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {summaryOpen && (
            <div className="animate-rise border-t border-dashed border-neutral-200 px-4 pb-4 pt-3">
              <div className="space-y-2.5">
                {order.lines.map(({ item, qty }) => (
                  <div key={item.id} className="flex items-center gap-2.5">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] bg-gradient-to-br ${item.tint} ring-1 ring-black/5`}>
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        emoji={item.emoji}
                        badgeClassName={item.badge}
                        className="h-7 w-7 rounded-md"
                        emojiClassName="text-base"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-bold text-neutral-900">{item.name}</p>
                      <p className="text-[10px] font-semibold text-stone-600">
                        {item.unit} · {formatINR(item.price)}
                      </p>
                    </div>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10.5px] font-extrabold text-neutral-700">
                      × {qty}
                    </span>
                    <span className="w-[44px] text-right text-[11.5px] font-extrabold tabular-nums text-neutral-900">
                      {formatINR(item.price * qty)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 space-y-1.5 border-t border-dashed border-neutral-200 pt-3 text-[11.5px]">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-500">Subtotal</span>
                  <span className="font-bold tabular-nums text-neutral-800">{formatINR(order.bill.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-500">Delivery fee</span>
                  <span className={`font-bold tabular-nums ${order.bill.delivery === 0 ? 'text-emerald-600' : 'text-neutral-800'}`}>
                    {order.bill.delivery === 0 ? 'FREE' : formatINR(order.bill.delivery)}
                  </span>
                </div>
                {order.bill.savings > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-neutral-500">Smart savings</span>
                    <span className="font-bold tabular-nums text-emerald-600">-{formatINR(order.bill.savings)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1 text-[13.5px] font-extrabold text-neutral-900">
                  <span>Total paid</span>
                  <span className="tabular-nums">{formatINR(order.bill.total)}</span>
                </div>
                <p className="text-[10.5px] font-medium text-stone-600">Paid via UPI · pallavi@okhdfc</p>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-[1.1rem] bg-[#F7F5F2] p-3 ring-1 ring-black/[0.04]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.7rem] bg-white text-emerald-600 ring-1 ring-black/5">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-stone-600">
                    Delivery address · Confirmed
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-bold text-neutral-900">
                    1122 block, hyderabad, 3rd floor
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* bottom actions */}
      <div className="absolute inset-x-0 bottom-0 z-20 space-y-2 border-t border-stone-200/60 bg-[#F4F1EC]/95 px-4 pb-4 pt-3 backdrop-blur">
        {delivered ? (
          <>
            <button
              type="button"
              onClick={() => setRateOpen(true)}
              className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[13.5px] font-bold text-white shadow-[0_20px_36px_-16px_rgba(16,185,129,0.95)] transition active:scale-[0.98]"
            >
              <Star className={`h-[18px] w-[18px] ${rated ? 'fill-amber-300 text-amber-300' : 'fill-white/25'}`} />
              {rated ? `You rated Ramu ${rated}★` : 'Rate Delivery'}
            </button>
            <button
              type="button"
              onClick={onHome}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[12.5px] font-bold text-neutral-700 ring-1 ring-black/5 shadow-[0_14px_26px_-18px_rgba(23,24,26,0.5)] transition active:scale-[0.98]"
            >
              <Home className="h-4 w-4" />
              Back to Home
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onHome}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[12.5px] font-bold text-neutral-700 ring-1 ring-black/5 shadow-[0_14px_26px_-18px_rgba(23,24,26,0.5)] transition active:scale-[0.98]"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </button>
        )}
      </div>

      {/* ---------- call mockup ---------- */}
      {callOpen && (
        <div className="animate-fade-in absolute inset-0 z-50 flex flex-col items-center justify-between bg-neutral-950/95 px-6 pb-10 pt-16 text-white backdrop-blur">
          <div className="flex flex-col items-center text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stone-600">
              {callSecs < 2 ? 'Calling…' : 'Connected · Encrypted'}
            </p>
            <div className="relative mt-6 flex h-28 w-28 items-center justify-center">
              <span className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-accent/50" />
              <span
                className="animate-pulse-ring absolute h-24 w-24 rounded-full bg-emerald-400/40"
                style={{ animationDelay: '0.7s' }}
              />
              <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-[30px] font-extrabold ring-4 ring-white/15">
                R
              </span>
            </div>
            <h3 className="mt-5 text-[22px] font-extrabold tracking-tight">Ramu</h3>
            <p className="mt-1 text-[12px] font-semibold text-stone-600">QuickAI Delivery Partner · +91 98480 22110</p>
            <p className="mt-4 rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-extrabold tabular-nums">
              {callTime}
            </p>
            <p className="mt-4 max-w-[230px] text-[11.5px] font-medium leading-relaxed text-stone-600">
              “Hi Pallavi, I am bringing your QuickAI bag. See you at the door.”
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCallOpen(false)}
            aria-label="End call"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_20px_36px_-12px_rgba(244,63,94,0.9)] transition active:scale-95"
          >
            <PhoneOff className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* ---------- chat mockup ---------- */}
      {chatOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => setChatOpen(false)}
            className="animate-fade-in absolute inset-0 cursor-default bg-neutral-900/45 backdrop-blur-[3px]"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Message Ramu"
            className="animate-sheet-up relative flex h-[68%] flex-col overflow-hidden rounded-t-[2.1rem] bg-white shadow-[0_-28px_60px_-20px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-200" />
            <div className="flex items-center gap-3 px-5 pb-3 pt-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-[14px] font-extrabold text-white">
                R
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-extrabold tracking-tight">Ramu</h3>
                <p className="text-[10.5px] font-medium text-stone-600">Delivery partner · replies in a few seconds</p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 active:scale-90"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto paper-bg px-4 py-3">
              {chat.map((msg) => {
                const mine = msg.from === 'me'
                return (
                  <div key={msg.id} className={`animate-rise flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] rounded-[1.1rem] px-3.5 py-2.5 text-[12px] font-medium leading-relaxed ${
                        mine
                          ? 'rounded-br-md bg-accent text-white shadow-[0_12px_22px_-14px_rgba(16,185,129,0.95)]'
                          : 'rounded-bl-md bg-white text-neutral-800 ring-1 ring-black/[0.04] shadow-[0_14px_28px_-20px_rgba(23,24,26,0.45)]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                )
              })}
              <div ref={chatEndRef} />
            </div>

            <div className="flex gap-2 overflow-x-auto border-t border-black/[0.04] bg-white px-4 pt-3">
              {['Call me on arrival', 'Leave it at the door', 'Thank you!'].map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => sendChat(text)}
                  className="h-8 shrink-0 rounded-full bg-accent/10 px-3 text-[10.5px] font-bold text-emerald-700 ring-1 ring-accent/20 transition hover:bg-accent/15 active:scale-95"
                >
                  {text}
                </button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                sendChat()
              }}
              className="flex items-center gap-2 bg-white px-4 pb-4 pt-3"
            >
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Message Ramu…"
                aria-label="Message Ramu"
                className="h-11 min-w-0 flex-1 rounded-full bg-[#F7F5F2] px-4 text-[12.5px] font-medium text-neutral-800 outline-none ring-1 ring-black/[0.04] placeholder:text-stone-600 focus:ring-2 focus:ring-accent/40"
              />
              <button
                type="submit"
                aria-label="Send message to Ramu"
                disabled={!draft.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-white shadow-[0_14px_24px_-12px_rgba(16,185,129,0.95)] transition active:scale-90 disabled:opacity-40"
              >
                <Send className="h-[17px] w-[17px]" />
              </button>
            </form>
          </section>
        </div>
      )}

      {/* ---------- rate delivery mockup ---------- */}
      {rateOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Close rating"
            onClick={() => setRateOpen(false)}
            className="animate-fade-in absolute inset-0 cursor-default bg-neutral-900/45 backdrop-blur-[3px]"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Rate Delivery"
            className="animate-sheet-up relative overflow-hidden rounded-t-[2.1rem] bg-white px-5 pb-6 pt-3 shadow-[0_-28px_60px_-20px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-neutral-200" />
            <div className="mt-4 flex flex-col items-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-[22px] font-extrabold text-white ring-4 ring-emerald-50">
                R
              </span>
              <h3 className="mt-3 text-[18px] font-extrabold tracking-tight text-neutral-900">Rate Delivery</h3>
              <p className="mt-1 text-[11.5px] font-medium text-neutral-500">
                How was your delivery with Ramu?
              </p>
              <div className="mt-4 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} star${n === 1 ? '' : 's'}`}
                    aria-pressed={rating >= n}
                    className="transition active:scale-90"
                  >
                    <Star
                      className={`h-9 w-9 transition ${
                        rating >= n ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="mt-2 h-4 text-[10.5px] font-bold text-amber-600">
                {rating === 0 ? '' : rating >= 4 ? 'Awesome! Thank you for the love.' : 'Thanks for the feedback.'}
              </p>
            </div>
            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                onClick={() => setRateOpen(false)}
                className="flex h-12 shrink-0 items-center justify-center rounded-full bg-[#F7F5F2] px-5 text-[12.5px] font-bold text-neutral-600 ring-1 ring-black/5 transition active:scale-95"
              >
                Later
              </button>
              <button
                type="button"
                disabled={rating === 0}
                onClick={() => {
                  setRated(rating)
                  setRateOpen(false)
                  if (onToast) onToast(`Thanks! You rated Ramu ${rating}★`)
                }}
                className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[13px] font-bold text-white shadow-[0_18px_32px_-14px_rgba(16,185,129,0.95)] transition active:scale-[0.98] disabled:opacity-40"
              >
                Submit Rating
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
