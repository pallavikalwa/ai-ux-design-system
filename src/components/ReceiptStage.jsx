import { useMemo } from 'react'
import { ArrowLeft, Bike, Home, Zap } from 'lucide-react'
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
      aria-label={`Barcode for order ${value}`}
      preserveAspectRatio="none"
      className="h-[46px] w-full"
    >
      {bars.map((bar, i) => (
        <rect key={i} x={bar.x} y="0" width={bar.w} height="46" fill="#17181A" />
      ))}
    </svg>
  )
}

function Dashed({ strong = false }) {
  return <div className={`my-3 border-t border-dashed ${strong ? 'border-neutral-400' : 'border-neutral-300'}`} />
}

export default function ReceiptStage({ order, onConfirm, onHome, onBack }) {
  const { lines, bill } = order
  const totalQty = lines.reduce((sum, line) => sum + line.qty, 0)
  const date = new Date(order.at)

  const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

  return (
    <div className="animate-slide-in-right paper-bg absolute inset-0 z-40 flex flex-col">
      <header className="flex items-center justify-between px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to bag"
          className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <div className="text-center">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-700">Order placed</p>
          <h2 className="text-[17px] font-extrabold leading-tight tracking-tight text-neutral-900">Your Receipt</h2>
        </div>
        <span className="h-10 w-10" aria-hidden="true" />
      </header>
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-7 pt-3">
        {/* thermal paper receipt */}
        <div className="animate-receipt-in relative mx-auto w-[320px]">
          <div className="receipt-edge-top" />
          <article className="receipt-paper relative bg-[#FCFBF8] px-5 pb-5 pt-4 text-neutral-900">
            {/* QuickAI header */}
            <header className="flex flex-col items-center">
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-[0_6px_12px_-6px_rgba(16,185,129,0.95)]">
                  <Zap className="h-3.5 w-3.5 fill-white" strokeWidth={1.5} />
                </span>
                <span className="text-[18px] font-extrabold tracking-tight">QuickAI</span>
              </div>
              <p className="mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.24em] text-stone-600">
                Groceries in 10 minutes
              </p>
              <div className="mt-2.5 text-center font-mono text-[10.5px] leading-relaxed text-neutral-500">
                <p className="font-bold tracking-wide text-neutral-800">Order {order.id}</p>
                <p>
                  {dateStr} · {timeStr}
                </p>
              </div>
            </header>

            {/* miniature 3D bag preview */}
            <div className="mt-3 flex flex-col items-center">
              <div className="relative h-[94px] w-[94px]">
                <span className="absolute -bottom-0.5 left-1/2 h-3 w-16 -translate-x-1/2 rounded-[50%] bg-black/15 blur-[5px]" />
                <BrandedBag
                  alt="QuickAI Bag"
                  className="relative h-[94px] w-[94px]"
                  imgClassName="drop-shadow-[0_12px_12px_rgba(23,24,26,0.22)]"
                />
              </div>
              <p className="mt-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-stone-600">
                {totalQty} {totalQty === 1 ? 'item' : 'items'} · 1 bag
              </p>
            </div>

            <Dashed />

            {/* itemized list */}
            <div className="space-y-1.5 font-mono text-[11.5px] leading-tight">
              {lines.map(({ item, qty }) => (
                <div key={item.id} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-neutral-700">
                    {item.name} <span className="text-stone-600">× {qty}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-neutral-900">
                    {formatINR(item.price * qty)}
                  </span>
                </div>
              ))}
            </div>

            <Dashed />

            {/* charges */}
            <div className="space-y-1.5 font-mono text-[11.5px]">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Subtotal</span>
                <span className="font-semibold tabular-nums text-neutral-900">{formatINR(bill.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Delivery Fee</span>
                <span className={`font-semibold tabular-nums ${bill.delivery === 0 ? 'text-emerald-600' : 'text-neutral-900'}`}>
                  {bill.delivery === 0 ? 'FREE' : formatINR(bill.delivery)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Smart Savings</span>
                <span className={`font-semibold tabular-nums ${bill.savings > 0 ? 'text-emerald-600' : 'text-stone-600'}`}>
                  {bill.savings > 0 ? `-${formatINR(bill.savings)}` : '₹0'}
                </span>
              </div>
            </div>

            <Dashed strong />

            <div className="flex items-baseline justify-between font-mono">
              <span className="text-[13px] font-bold tracking-[0.1em]">TOTAL</span>
              <span className="text-[19px] font-bold tracking-tight tabular-nums">{formatINR(bill.total)}</span>
            </div>
            <p className="mt-0.5 text-right font-mono text-[8.5px] text-stone-600">Inclusive of all taxes</p>

            <div className="mt-3">
              <Barcode value={order.id} />
              <p className="mt-1 text-center font-mono text-[9.5px] font-semibold tracking-[0.3em] text-neutral-600">
                {order.id}
              </p>
            </div>

            <p className="mt-2.5 text-center text-[10px] font-bold tracking-[0.28em] text-neutral-800">
              THANK YOU FOR ORDERING
            </p>
          </article>
          <div className="receipt-edge-bottom" />
        </div>

        {/* actions */}
        <div className="mx-auto mt-5 w-[320px] space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[13.5px] font-bold text-white shadow-[0_22px_40px_-16px_rgba(16,185,129,0.95)] transition active:scale-[0.98]"
          >
            <Bike className="h-[18px] w-[18px]" />
            Confirm &amp; Track Order
          </button>
          <button
            type="button"
            onClick={onHome}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-[13px] font-bold text-neutral-700 ring-1 ring-black/5 shadow-[0_14px_26px_-18px_rgba(23,24,26,0.5)] transition active:scale-[0.98]"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </button>
          <p className="text-center text-[10px] font-medium text-neutral-500">
            Back to Home clears your bag.
          </p>
        </div>
      </div>
    </div>
  )
}
