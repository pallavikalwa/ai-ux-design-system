import { DeliveryNote } from './DeliveryPicker'
import { useState } from 'react'
import { ArrowLeft, BadgeCheck, Bike, CheckCircle2, Home, Info, PackageCheck } from 'lucide-react'
import { ITEMS_BY_ID, formatINR } from '../data/items'

const SIM_STEPS = [
  { id: 0, label: 'Confirmed', desc: 'Prices and quantities recorded at checkout', icon: CheckCircle2 },
  { id: 1, label: 'Packing', desc: 'Simulated warehouse step — no real fulfillment', icon: PackageCheck },
  { id: 2, label: 'Dispatched', desc: 'Simulated courier status — no real rider assigned', icon: Bike },
  { id: 3, label: 'Delivered', desc: 'End of simulated tracking preview', icon: BadgeCheck },
]

export default function TrackerStage({ onReceipt, onOpenProduct, order, onHome, onBack }) {
  const [step, setStep] = useState(0)
  const items = order.items || []
  const total = order.total ?? order.bill?.total ?? 0

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-20 px-4 py-3">
        <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
          >
            <ArrowLeft />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="font-[var(--font-manrope)] text-xl font-bold text-[var(--color-text-primary)]">
              Order {order.id}
            </h1>
          </div>
          <span className="size-11 shrink-0" aria-hidden="true" />
        </div>
      </header>

      <div className="mx-auto max-w-[800px] space-y-4 px-4 pb-28 pt-4 lg:px-8">
        <div
          role="note"
          className="flex items-start gap-3"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warning)]" />
          <p className="text-sm leading-relaxed text-[var(--color-text-primary)]">
            <span className="font-semibold">Simulated order tracking only.</span>{' '}
            Use the demo controls to preview each stage. No delivery will take place.
          </p>
        </div>

        <p className="font-bold tabular-nums">Total {formatINR(total)}</p>
        <DeliveryNote order={order} showAddress />
        <section className="bento-card p-4">
          <h2 className="text-xl font-bold">Delivery Progress</h2>
          <p role="status" className="mt-1 text-sm font-semibold text-[var(--color-emerald)]">
            Step {step + 1} of {SIM_STEPS.length} · {SIM_STEPS[step].label}
          </p>
          <div aria-hidden="true" className="my-4 flex gap-1">
            {SIM_STEPS.map(s => <span key={s.id} className={`h-2 flex-1 rounded-full ${step >= s.id ? 'bg-[var(--color-emerald)]' : 'bg-[var(--color-border)]'}`} />)}
          </div>
          <details><summary className="min-h-11 cursor-pointer font-semibold">Preview demo stages</summary>
          <fieldset className="min-w-0">
            <legend className="mb-2 font-semibold">Demo Controls</legend>
            <div className="demo-controls grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SIM_STEPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  aria-pressed={step === s.id}
                  className={`min-h-11 rounded-xl border px-1 text-sm font-semibold transition ${
                    step === s.id
                      ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </fieldset>
          </details>
          {step === 3 && <div className="border-t py-2">
            <button className="min-h-11 font-bold" onClick={onReceipt}>View receipt</button>
            <details><summary className="min-h-11 cursor-pointer">Report an issue</summary>
              <p>Demo only. No report will be sent. Check the receipt for item quantities and charges.</p>
            </details>
          </div>}
          <ol aria-label="Status timeline" className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-4">
            {SIM_STEPS.map((s) => {
              const Icon = s.icon
              const reached = step >= s.id
              return (
                <li aria-current={step === s.id ? "step" : undefined} key={s.id} className="flex items-start gap-3">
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
                      className={`text-sm font-semibold ${
                        reached ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {s.label}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">{s.desc}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* Snapshot summary */}
        <section className="px-1">
          <div className="flex flex-wrap items-center justify-between">
            <h2 className="font-[var(--font-manrope)] text-base font-bold text-[var(--color-text-primary)]">
              Order Snapshot
            </h2>
            <span className="text-base font-bold tabular-nums text-[var(--color-text-primary)]">
              {formatINR(total)}
            </span>
          </div>
          {items.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm text-[var(--color-text-secondary)]">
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
          <dl className="grid grid-cols-[1fr_auto] text-sm tabular-nums">
            <dt>Subtotal</dt><dd>{formatINR(order.subtotal)}</dd>
            <dt>Delivery fee</dt><dd>{formatINR(order.deliveryFee)}</dd>
            <dt>Discount</dt><dd>−{formatINR(order.discount || 0)}</dd>
          </dl>
        </section>

        <button
          type="button"
          onClick={onHome}
          className="btn-emerald flex h-12 w-full items-center justify-center gap-2 text-base font-semibold"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </button>
      </div>
    </div>
  )
}
