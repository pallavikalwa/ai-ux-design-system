import { useRef, useState } from 'react'
import { ArrowLeft, Minus, Plus, ReceiptText } from 'lucide-react'
import ProductImage from './ProductImage'
import BrandedBag from './BrandedBag'
import { formatINR } from '../data/items'

const DELIVERY_SLOTS = ['Standard (demo)', 'Later today (demo)', 'Scheduled (demo)']

export default function BagStage({
  lines,
  bill,
  count,
  onInc,
  onDec,
  onBack,
  onFinalize,
  isPlacingOrder = false,
  addressLabel = 'HOME · Demo address',
}) {
  const review = useRef(null)
  const [slot, setSlot] = useState(0)

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-30 px-4 py-3 lg:px-8">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to shopping"
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                Simulated Checkout
              </p>
              <h1 className="font-[var(--font-manrope)] text-[22px] font-bold leading-tight text-[var(--color-text-primary)]">
                Smart Cart
              </h1>
            </div>
          </div>
          <span className="glass-pill rounded-full px-3 py-1.5 text-[12px] font-bold tabular-nums text-[var(--color-text-primary)]">
            {count} {count === 1 ? 'item' : 'items'}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-[1040px] px-4 pb-[160px] pt-5 lg:px-8 lg:pb-12">
        {lines.length === 0 ? (
          <div className="bento-card paper-grain mx-auto max-w-[420px] p-8 text-center">
            <div className="relative z-[2] mx-auto h-36 w-36">
              <BrandedBag alt="QuickAI Bag" className="h-full w-full" />
            </div>
            <h2 className="mt-4 font-[var(--font-manrope)] text-[20px] font-bold text-[var(--color-text-primary)]">
              Your cart is empty
            </h2>
            <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
              Add demo catalog items to review your subtotal, fees, and simulated receipt.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="btn-emerald mt-5 h-12 px-6 text-[14px] font-semibold"
            >
              Browse items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.9fr] lg:items-start">
            {/* Cart items */}
            <section className="space-y-4">
              <div className="bento-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                  Delivering to
                </p>
                <p className="mt-1 text-[14px] font-semibold text-[var(--color-text-primary)]">
                  {addressLabel}
                </p>
              </div>

              <div className="bento-card p-4">
                <h2 className="font-[var(--font-manrope)] text-[16px] font-bold text-[var(--color-text-primary)]">
                  Items in Cart
                </h2>
                <div className="mt-2 divide-y divide-[var(--color-border)]">
                  {lines.map(({ item, qty }) => {
                    const maxStock = typeof item.stock === 'number' ? item.stock : 99
                    return (
                      <div key={item.id} className="flex items-center gap-3 py-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warm-ivory)] p-1">
                          <ProductImage
                            src={item.image}
                            alt={item.name}
                            emoji={item.emoji}
                            badgeClassName={item.badge}
                            className="h-full w-full"
                            emojiClassName="text-2xl"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold text-[var(--color-text-primary)]">
                            {item.name}
                          </p>
                          <p className="text-[12px] tabular-nums text-[var(--color-text-secondary)]">
                            {formatINR(item.price)} · {item.unit}
                            {typeof item.stock === 'number' ? ` · ${item.stock} left` : ''}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <div className="flex h-11 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)]">
                            <button
                              type="button"
                              onClick={() => onDec(item.id)}
                              aria-label={`Remove one ${item.name}`}
                              className="flex h-11 w-9 items-center justify-center rounded-l-xl text-[var(--color-text-primary)] hover:bg-[var(--color-warm-oat)]"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                            <span className="min-w-[20px] text-center text-[13px] font-bold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onInc(item.id)}
                              disabled={qty >= maxStock}
                              aria-label={`Add one more ${item.name}`}
                              className="flex h-11 w-9 items-center justify-center rounded-r-xl text-[var(--color-text-primary)] hover:bg-[var(--color-warm-oat)] disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                          </div>
                          <span className="w-[58px] text-right text-[14px] font-bold tabular-nums text-[var(--color-text-primary)]">
                            {formatINR(item.price * qty)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bento-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                  Simulated Delivery Preference
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {DELIVERY_SLOTS.map((label, i) => {
                    const active = slot === i
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setSlot(i)}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-xl border px-3 text-[13px] font-semibold transition ${
                          active
                            ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
                            : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                        }`}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* Summary */}
            <aside className="bento-card paper-grain p-5 lg:sticky lg:top-24">
              <div className="relative z-[2]">
                <h2 className="font-[var(--font-manrope)] text-[18px] font-bold text-[var(--color-text-primary)]">
                  Order Summary
                </h2>
                <div className="mt-4 space-y-2.5 text-[14px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--color-text-secondary)]">Subtotal</span>
                    <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                      {formatINR(bill.subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--color-text-secondary)]">Delivery fee (demo)</span>
                    <span
                      className={`font-semibold tabular-nums ${
                        bill.delivery === 0
                          ? 'text-[var(--color-success)]'
                          : 'text-[var(--color-text-primary)]'
                      }`}
                    >
                      {bill.delivery === 0 ? 'FREE' : formatINR(bill.delivery)}
                    </span>
                  </div>
                  {bill.savings > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--color-text-secondary)]">Demo discount</span>
                      <span className="font-semibold tabular-nums text-[var(--color-success)]">
                        -{formatINR(bill.savings)}
                      </span>
                    </div>
                  )}
                  {!bill.eligible && bill.missingForFree > 0 && (
                    <p className="rounded-xl bg-[var(--color-fresh-mint)] px-3 py-2 text-[12px] font-medium text-[var(--color-deep-forest)]">
                      Add <span className="font-bold tabular-nums">{formatINR(bill.missingForFree)}</span> more for free demo delivery.
                    </p>
                  )}
                  <div className="flex items-center justify-between border-t border-dashed border-[var(--color-border)] pt-3 text-[18px] font-bold text-[var(--color-text-primary)]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatINR(bill.total)}</span>
                  </div>
                </div>
                <p className="mt-2 text-[12px] text-[var(--color-text-secondary)]">
                  Simulated checkout only — no real payment is collected.
                </p>

                <button
                  type="button"
                  onClick={() => review.current.showModal()}
                  disabled={isPlacingOrder}
                  className="btn-emerald mt-4 hidden h-12 w-full items-center justify-center gap-2 text-[15px] font-semibold lg:flex"
                >
                  <ReceiptText className="h-5 w-5" />
                  Review order
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <dialog ref={review} aria-labelledby="review-title" className="bento-card m-auto w-[min(420px,90vw)] p-5 text-sm tabular-nums backdrop:bg-black/30">
        <h2 id="review-title" className="text-xl font-bold">Final review</h2>
        <p className="my-3">{addressLabel} · {DELIVERY_SLOTS[slot]}</p>
        <ul>
          {lines.map(({ item, qty }) => (
            <li key={item.id} className="flex justify-between gap-3 py-1">
              <span>{item.name} × {qty}</span><span>{formatINR(item.price * qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t pt-3">Subtotal {formatINR(bill.subtotal)} · Delivery {formatINR(bill.delivery)}</p>
        {bill.savings > 0 && <p>Discount −{formatINR(bill.savings)}</p>}
        <p className="my-2 text-lg font-bold">Total {formatINR(bill.total)}</p>
        <p>Demo payment only. No money will be charged.</p>
        <button type="button" className="min-h-12 w-full" disabled={isPlacingOrder} onClick={() => review.current.close()}>
          Edit cart
        </button>
        <button type="button" className="btn-emerald min-h-12 w-full" disabled={isPlacingOrder} onClick={onFinalize}>
          {isPlacingOrder ? 'Saving order…' : 'Confirm Demo Order'}
        </button>
      </dialog>

      {/* Mobile / tablet checkout bar */}
      {lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-[var(--color-border)] bg-[var(--color-white)]/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => review.current.showModal()}
            disabled={isPlacingOrder}
            className="btn-emerald mx-auto flex h-12 w-full max-w-[640px] items-center justify-between px-5 text-[14px] font-semibold"
          >
            <span className="flex items-center gap-2">
              <ReceiptText className="h-4 w-4" />
              Review order
            </span>
            <span className="tabular-nums">{formatINR(bill.total)}</span>
          </button>
        </div>
      )}
    </div>
  )
}
