import { DeliveryNote } from './DeliveryPicker'
import { useState } from 'react'
import { ArrowLeft, BadgeCheck, Bike, CheckCircle2, Home, Info, PackageCheck, Store } from 'lucide-react'
import { ITEMS_BY_ID, formatINR } from '../data/items'

const SIM_STEPS = [
  { id: 0, label: 'Order confirmed', desc: 'Prices and quantities recorded at checkout', icon: CheckCircle2 },
  { id: 1, label: 'Packing', desc: 'Simulated warehouse step — no real fulfillment', icon: PackageCheck },
  { id: 2, label: 'Dispatch', desc: 'Simulated courier status — no real rider assigned', icon: Bike },
  { id: 3, label: 'Delivered', desc: 'End of simulated tracking preview', icon: BadgeCheck },
]

export default function TrackerStage({ onOpenProduct, order, onHome, onBack }) {
  const [step, setStep] = useState(0)
  const items = order.items || []
  const total = order.total ?? order.bill?.total ?? 0
  const riderPct = (step / (SIM_STEPS.length - 1)) * 78 + 11

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-20 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
          >
            <ArrowLeft />
          </button>
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-warning)]">
              Simulated Tracking
            </p>
            <h1 className="font-[var(--font-manrope)] text-[20px] font-bold text-[var(--color-text-primary)]">
              Order {order.id}
            </h1>
          </div>
          <span className="h-11 w-11" aria-hidden="true" />
        </div>
      </header>

      <div className="mx-auto max-w-[800px] space-y-4 px-4 pb-16 pt-5 lg:px-8">
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-[var(--color-warning)]/30 bg-[var(--color-white)] p-4"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warning)]" />
          <p className="text-[13px] leading-relaxed text-[var(--color-text-primary)]">
            <span className="font-semibold">Simulated order tracking only.</span>{' '}
            No real courier, map telemetry, or physical delivery is associated with this demo order.
          </p>
        </div>

        {/* Simulated route diagram */}
        <DeliveryNote order={order} />
        <section className="bento-card overflow-hidden p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[var(--color-warm-ivory)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Simulated map preview
            </span>
            <span className="text-[12px] font-semibold tabular-nums text-[var(--color-emerald)]">
              Step {step + 1} of {SIM_STEPS.length}
            </span>
          </div>

          <div className="relative mt-5 flex h-24 items-center rounded-2xl bg-[var(--color-fresh-mint)]/55 px-6">
            <div className="h-1.5 w-full rounded-full bg-[var(--color-border)]" />
            <div
              className="absolute left-6 h-1.5 rounded-full bg-[var(--color-emerald)] transition-all duration-300"
              style={{ width: `calc(${riderPct}% - 12px)` }}
            />
            <span
              className="absolute left-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-emerald)] text-white shadow-sm"
              aria-label="Demo hub"
            >
              <Store className="h-5 w-5" />
            </span>
            <span
              className="absolute flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-[var(--color-deep-forest)] text-white shadow-md transition-all duration-300"
              style={{ left: `${riderPct}%` }}
              aria-label="Simulated progress marker"
            >
              {step === SIM_STEPS.length - 1 ? <BadgeCheck className="h-5 w-5" /> : <Bike className="h-5 w-5" />}
            </span>
            <span
              className="absolute right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-white)] text-[var(--color-emerald)] ring-1 ring-[var(--color-border)]"
              aria-label="Demo destination"
            >
              <Home className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {SIM_STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                aria-pressed={step === s.id}
                className={`min-h-[44px] flex-1 rounded-xl border px-3 text-[12px] font-semibold transition ${
                  step === s.id
                    ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-secondary)]'
                }`}
              >
                Step {s.id + 1}
              </button>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section className="bento-card p-5">
          <h2 className="font-[var(--font-manrope)] text-[18px] font-bold text-[var(--color-text-primary)]">
            Status timeline
          </h2>
          <ol className="mt-4 space-y-3">
            {SIM_STEPS.map((s) => {
              const Icon = s.icon
              const reached = step >= s.id
              return (
                <li key={s.id} className="flex items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      reached
                        ? 'bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]'
                        : 'bg-[var(--color-warm-ivory)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p
                      className={`text-[14px] font-semibold ${
                        reached ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {s.label}
                    </p>
                    <p className="text-[12px] text-[var(--color-text-secondary)]">{s.desc}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* Snapshot summary */}
        <section className="bento-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-manrope)] text-[16px] font-bold text-[var(--color-text-primary)]">
              Order Snapshot
            </h2>
            <span className="text-[16px] font-bold tabular-nums text-[var(--color-text-primary)]">
              {formatINR(total)}
            </span>
          </div>
          {items.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-[13px] text-[var(--color-text-secondary)]">
              {items.map((line) => (
                <li key={line.productId} className="flex items-center justify-between">
                  <span><button className="min-h-11 text-left" disabled={!ITEMS_BY_ID[line.productId]} onClick={() => onOpenProduct(ITEMS_BY_ID[line.productId])}>{line.nameSnapshot} × {line.quantity}</button></span>
                  <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                    {formatINR(line.unitPriceSnapshot * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <button
          type="button"
          onClick={onHome}
          className="btn-emerald flex h-12 w-full items-center justify-center gap-2 text-[15px] font-semibold"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </button>
      </div>
    </div>
  )
}
