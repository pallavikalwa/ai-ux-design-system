import { useMemo } from 'react'
import { ArrowLeft, Bike, Home } from 'lucide-react'
import BrandedBag from './BrandedBag'
import { formatINR } from '../data/items'

function Barcode({ value }) {
  const bars = useMemo(() => {
    let seed = 11
    for (let i = 0; i < value.length; i += 1) {
      seed = (seed * 31 + value.charCodeAt(i) * 17) % 233280
    }
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
    const result = [{ x: 0, w: 2.4 }]
    let x = 4.2
    while (x < 209) {
      const w = 0.9 + Math.floor(rand() * 3) * 0.85
      result.push({ x, w })
      x += w + 1.1 + Math.floor(rand() * 2) * 0.9
    }
    result.push({ x: 212.4, w: 2.4 })
    return result
  }, [value])

  return (
    <svg
      viewBox="0 0 214.8 46"
      role="img"
      aria-label={`Demo receipt barcode for order ${value}`}
      preserveAspectRatio="none"
      className="h-[46px] w-full"
    >
      {bars.map((bar, i) => (
        <rect key={i} x={bar.x} y="0" width={bar.w} height="46" fill="var(--color-text-primary)" />
      ))}
    </svg>
  )
}

function Dashed() {
  return <div className="my-3 border-t border-dashed border-[var(--color-border)]" />
}

export default function ReceiptStage({ order, onConfirm, onHome, onBack }) {
  const items = order.items || order.lines.map(({ item, qty }) => ({
    productId: item.id,
    nameSnapshot: item.name,
    unitSnapshot: item.unit,
    unitPriceSnapshot: item.price,
    quantity: qty,
  }))
  const subtotal = order.subtotal ?? order.bill?.subtotal ?? 0
  const deliveryFee = order.deliveryFee ?? order.bill?.delivery ?? 0
  const savings = order.discount ?? order.bill?.savings ?? 0
  const total = order.total ?? order.bill?.total ?? 0
  const totalQty = items.reduce((sum, line) => sum + line.quantity, 0)
  const date = new Date(order.createdAt || order.at)

  const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-20 px-4 py-3 lg:px-8">
        <div className="mx-auto flex max-w-[640px] items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to cart"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
              Simulated Receipt
            </p>
            <h1 className="font-[var(--font-manrope)] text-[20px] font-bold text-[var(--color-text-primary)]">
              Order Saved Locally
            </h1>
          </div>
          <span className="h-11 w-11" aria-hidden="true" />
        </div>
      </header>

      <div className="mx-auto max-w-[420px] px-4 pb-16 pt-6">
        <div className="animate-receipt-in">
          <div className="receipt-edge-top" />
          {/* JetBrains Mono permitted strictly for thermal receipts per DESIGN_SYSTEM.md */}
          <article className="receipt-paper font-receipt bg-[var(--color-white)] px-5 pb-6 pt-4 text-[var(--color-text-primary)]">
            <header className="flex flex-col items-center text-center">
              <div className="h-16 w-16">
                <BrandedBag alt="QuickAI Bag" className="h-full w-full" />
              </div>
              <p className="mt-2 font-[var(--font-manrope)] text-[18px] font-extrabold tracking-tight text-[var(--color-deep-forest)]">
                QuickAI
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">
                Demo Receipt · Simulated Checkout
              </p>
              <div className="mt-2 text-[11px] text-[var(--color-text-secondary)]">
                <p className="font-bold text-[var(--color-text-primary)]">Order {order.id}</p>
                <p>{dateStr} · {timeStr}</p>
                <p className="mt-0.5 tabular-nums">{totalQty} {totalQty === 1 ? 'item' : 'items'} · price snapshot locked</p>
              </div>
            </header>

            <Dashed />

            <div className="space-y-1.5 text-[12px]">
              {items.map((line) => (
                <div key={line.productId} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {line.nameSnapshot}{' '}
                    <span className="text-[var(--color-text-secondary)]">× {line.quantity}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatINR(line.unitPriceSnapshot * line.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <Dashed />

            <div className="space-y-1.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Delivery Fee</span>
                <span className="font-semibold tabular-nums">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--color-text-secondary)]">Demo Discount</span>
                  <span className="font-semibold tabular-nums text-[var(--color-success)]">
                    -{formatINR(savings)}
                  </span>
                </div>
              )}
            </div>

            <Dashed />

            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-bold tracking-wider">TOTAL</span>
              <span className="text-[20px] font-bold tabular-nums">{formatINR(total)}</span>
            </div>
            <p className="mt-1 text-right text-[10px] text-[var(--color-text-secondary)]">
              Simulated order · no payment charged
            </p>

            <div className="mt-4">
              <Barcode value={order.id} />
              <p className="mt-1 text-center text-[10px] font-semibold tracking-[0.25em] text-[var(--color-text-secondary)]">
                {order.id}
              </p>
            </div>
          </article>
          <div className="receipt-edge-bottom" />
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className="btn-emerald flex h-12 w-full items-center justify-center gap-2 text-[15px] font-semibold"
          >
            <Bike className="h-5 w-5" />
            View Simulated Tracking
          </button>
          <button
            type="button"
            onClick={onHome}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] text-[14px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-warm-ivory)]"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
