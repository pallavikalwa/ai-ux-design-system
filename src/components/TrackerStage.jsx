import { useEffect, useState } from 'react'
import { BadgeCheck, Bike, Check, Home, Package, ShoppingBag } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

const STEPS = [
  { label: 'Confirmed', desc: 'QuickAI received your order', icon: BadgeCheck, title: 'Your order is confirmed', heroDesc: 'Estimated delivery in 10 minutes' },
  { label: 'Packing', desc: 'Your bag is being packed', icon: Package, title: 'Packing your bag', heroDesc: 'Fresh items are going in.' },
  { label: 'On the way', desc: 'Ramu is on the route', icon: Bike, title: 'On the way', heroDesc: 'Ramu is almost at your door.' },
  { label: 'Delivered', desc: 'At your door', icon: Home, title: 'Delivered!', heroDesc: 'Enjoy your fresh groceries.' },
]

export default function TrackerStage({ order, onHome }) {
  const [step, setStep] = useState(0)
  const current = STEPS[step]
  const totalQty = order.lines.reduce((sum, line) => sum + line.qty, 0)

  useEffect(() => {
    if (step >= STEPS.length - 1) return undefined
    const timer = setTimeout(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 2200)
    return () => clearTimeout(timer)
  }, [step])

  return (
    <div className="animate-slide-in-right absolute inset-0 z-40 flex flex-col bg-canvas">
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-600">Live tracking</p>
            <h2 className="text-[19px] font-extrabold tracking-tight text-neutral-900">Order {order.id}</h2>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-500/20 shadow-[0_10px_20px_-14px_rgba(16,185,129,0.9)]">
            <span className={`h-1.5 w-1.5 rounded-full ${step === STEPS.length - 1 ? 'bg-emerald-500' : 'animate-pulse bg-emerald-500'}`} />
            {step === STEPS.length - 1 ? 'Delivered' : `ETA ${8 - step * 2} mins`}
          </span>
        </div>

        {/* hero status card */}
        <section className="relative mt-4 overflow-hidden rounded-[1.9rem] bg-gradient-to-br from-emerald-500 to-emerald-700 p-5 text-white shadow-[0_26px_48px_-24px_rgba(16,185,129,0.95)]">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-emerald-300/30 blur-2xl" />
          <div className="relative flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100">
                {step === STEPS.length - 1 ? 'Order complete' : 'Arriving shortly'}
              </p>
              <h3 className="mt-1 text-[21px] font-extrabold leading-tight tracking-tight">{current.title}</h3>
              <p className="mt-1 text-[12px] font-medium text-emerald-50/90">{current.heroDesc}</p>
            </div>
            <div
              className="relative h-[108px] w-[108px] shrink-0"
              style={{ animation: 'float 4.2s ease-in-out infinite' }}
            >
              <span className="absolute -bottom-1 left-1/2 h-3.5 w-20 -translate-x-1/2 rounded-[50%] bg-emerald-950/30 blur-md" />
              <ProductImage
                src="/images/bag.png"
                alt="QuickAI grocery bag"
                emoji="🛍️"
                badgeClassName="from-white/25 to-white/10"
                className="relative h-full w-full rounded-[1.7rem]"
                emojiClassName="text-6xl"
                imgClassName="drop-shadow-[0_16px_16px_rgba(6,60,44,0.45)]"
              />
            </div>
          </div>
          <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all duration-700 ease-out"
              style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
        </section>

        {/* rider card */}
        <section className="mt-3 flex items-center gap-3 rounded-[1.5rem] bg-white px-4 py-3 ring-1 ring-black/[0.04] shadow-[0_16px_32px_-24px_rgba(23,24,26,0.5)]">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-[15px] font-extrabold text-white ring-2 ring-white shadow-[0_12px_22px_-10px_rgba(91,77,245,0.95)]">
            R
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
              <Bike className="h-2.5 w-2.5" />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-neutral-900">
              Ramu
              <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-extrabold text-amber-600 ring-1 ring-amber-500/15">
                ★ 4.9
              </span>
            </p>
            <p className="mt-0.5 truncate text-[10.5px] font-medium text-neutral-400">
              {step === STEPS.length - 1
                ? 'Ramu delivered your order'
                : 'Your delivery partner · Estimated delivery in 10 minutes'}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/15">
            Rider
          </span>
        </section>

        {/* 4-step tracker */}
        <section className="mt-4 rounded-[1.7rem] bg-white p-4 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
          <ol>
            {STEPS.map((s, i) => {
              const done = i < step || step === STEPS.length - 1
              const active = i === step && step !== STEPS.length - 1
              const Icon = s.icon
              return (
                <li key={s.label} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < STEPS.length - 1 && (
                    <span
                      className={`absolute left-[15px] top-8 h-[calc(100%-28px)] w-[2px] rounded-full transition-colors duration-500 ${
                        i < step ? 'bg-emerald-500' : 'bg-neutral-200'
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-500 ${
                      done
                        ? 'bg-emerald-500 text-white shadow-[0_8px_16px_-6px_rgba(16,185,129,0.95)]'
                        : active
                          ? 'bg-white text-emerald-600 ring-2 ring-emerald-500 shadow-[0_0_0_5px_rgba(16,185,129,0.14)]'
                          : 'bg-neutral-100 text-neutral-400 ring-1 ring-black/5'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-[13px] font-bold ${done || active ? 'text-neutral-900' : 'text-neutral-400'}`}>
                        {s.label}
                      </p>
                      {active && (
                        <span className="animate-pop rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-600 ring-1 ring-emerald-500/15">
                          Now
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-neutral-400">
                      {active ? s.desc : done ? 'Done' : s.desc}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* order summary */}
        <section className="mt-3 flex items-center justify-between gap-3 rounded-[1.5rem] bg-white px-4 py-3 ring-1 ring-black/[0.04] shadow-[0_16px_32px_-24px_rgba(23,24,26,0.5)]">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-neutral-900">
                {totalQty} {totalQty === 1 ? 'item' : 'items'} · {formatINR(order.bill.total)}
              </p>
              <p className="truncate text-[10.5px] font-medium text-neutral-400">Delivering to Home · Hyderabad</p>
            </div>
          </div>
          {step === STEPS.length - 1 && <Check className="h-5 w-5 shrink-0 text-emerald-500" strokeWidth={3} />}
        </section>
      </div>

      <div className="border-t border-black/[0.04] bg-canvas/95 px-4 pb-4 pt-3 backdrop-blur">
        <button
          type="button"
          onClick={onHome}
          className="flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[13.5px] font-bold text-white shadow-[0_20px_36px_-16px_rgba(91,77,245,0.95)] transition active:scale-[0.98]"
        >
          <Home className="h-[18px] w-[18px]" />
          Back to Home
        </button>
      </div>
    </div>
  )
}
