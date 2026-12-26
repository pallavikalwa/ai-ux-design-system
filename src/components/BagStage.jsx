import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Minus, Plus, ReceiptText, X } from 'lucide-react'
import ProductImage from './ProductImage'
import BrandedBag from './BrandedBag'
import { ITEMS, formatINR } from '../data/items'

import DeliveryPicker from './DeliveryPicker'
import { deliveryLabel, deliverySnapshot, standard } from '../lib/delivery'

export default function BagStage({
  lines,
  bill,
  count,
  stage, onStage, onOpenProduct,
  onInc,
  onDec,
  onBack,
  onFinalize,
  isPlacingOrder = false,
  addressLabel = 'HOME · Demo address',
}) {
  const [payment, setPayment] = useState('Cash on delivery')
  const [query, setQuery] = useState('')
  const matches = ITEMS.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
  const catalogue = useRef(null)
  const review = useRef(null)
  useLayoutEffect(() => {
    const reviewing = stage === 'review' || stage === 'catalogue'
    if (stage !== 'catalogue' && catalogue.current.open) catalogue.current.close()
    if (!reviewing && review.current.open) review.current.close()
    if (reviewing && !review.current.open) review.current.showModal()
    if (stage === 'catalogue' && !catalogue.current.open) catalogue.current.showModal()
  }, [stage])
  const cancel = event => {
    event.stopPropagation()
    event.preventDefault()
    onBack()
  }
  const [delivery, setDelivery] = useState(standard)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    if (stage === 'confirmed') setDelivery(standard)
    if (!['bag', 'review', 'catalogue'].includes(stage)) return
    const refresh = () => setNow(new Date())
    refresh()
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [stage])
  const valid = deliverySnapshot(delivery, now)
  const picker = <DeliveryPicker value={delivery} now={now} onChange={setDelivery} />
  function confirm() {
    const current = new Date()
    setNow(current)
    if (deliverySnapshot(delivery, current)) onFinalize(delivery)
  }

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-30 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <ArrowLeft />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                Checkout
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
              Add products to review your subtotal and fees.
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
                      <div key={item.id} className="flex flex-wrap items-center gap-3 py-3">
                        <button onClick={() => onOpenProduct(item)} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warm-ivory)] p-1">
                          <ProductImage
                            src={item.image}
                            alt={item.name}
                            emoji={item.emoji}
                            badgeClassName={item.badge}
                            className="h-full w-full"
                            emojiClassName="text-2xl"
                          />
                        </button>
                        <div className="min-w-24 flex-1">
                          <button onClick={() => onOpenProduct(item)} className="text-left text-[14px] font-semibold text-[var(--color-text-primary)]">
                            {item.name}
                          </button>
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
                {picker}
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
                    <span className="text-[var(--color-text-secondary)]">Delivery fee</span>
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
                      Add <span className="font-bold tabular-nums">{formatINR(bill.missingForFree)}</span> more for free delivery.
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
                  onClick={() => onStage('review')}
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

      <dialog onCancel={cancel} ref={review} aria-labelledby="review-title" className="bento-card m-auto w-[min(420px,90vw)] p-5 text-sm tabular-nums backdrop:bg-black/30">
        <button aria-label="Close review" className="float-right grid size-11 place-items-center" onClick={onBack}><X /></button>
        <h2 id="review-title" className="text-xl font-bold">Final review</h2>
        <p className="my-3">{addressLabel}</p>
        <details className="group mb-3 border-y py-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            Edit delivery <span className="group-open:hidden">· {valid ? deliveryLabel(valid) : 'Choose a valid window'}<small className="block font-normal">Simulated scheduling · Local time</small></span>
          </summary>
          {picker}
        </details>
        <label>Demo payment
          <select className="my-2 block min-h-12 w-full rounded-xl border px-2" value={payment} onChange={e => setPayment(e.target.value)}>
            <option>Cash on delivery</option><option>UPI (prototype)</option>
          </select>
        </label>
        {!count && <p role="status">Add products to confirm your order.</p>}
        <ul>
          {lines.map(({ item, qty }) => (
            <li key={item.id} className="border-b py-2">
              <div className="flex justify-between gap-2 font-semibold"><button className="min-h-11 text-left" onClick={() => onOpenProduct(item)}>{item.name}</button>{formatINR(item.price * qty)}</div>
              <div className="flex items-center gap-2">
                <button className="size-11" aria-label={'Decrease ' + item.name} onClick={() => onDec(item.id)}>−</button>
                {qty}
                <button className="size-11" aria-label={'Increase ' + item.name} disabled={qty >= item.stock} onClick={() => onInc(item.id)}>+</button>
                <button className="ml-auto min-h-11" onClick={() => onDec(item.id, true)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <button className="min-h-11 font-bold text-[var(--color-emerald)]" onClick={() => onStage('catalogue')}>Add more products</button>
        <dialog onCancel={cancel} ref={catalogue} className="bento-card m-auto w-[min(420px,90vw)] p-4 backdrop:bg-black/30" aria-label="Add products">
          <div className="sticky top-0 flex bg-white">
            <input type="search" className="min-w-0 flex-1 border px-2" aria-label="Search catalogue" placeholder="Search catalogue" value={query} onChange={e => setQuery(e.target.value)} />
            <button className="grid size-11 place-items-center" aria-label="Close catalogue" onClick={onBack}><X /></button>
          </div>
          {!matches.length && <p role="status" className="py-4">No products found. Try another name.</p>}
          {matches.map(item => {
            const qty = lines.find(line => line.item.id === item.id)?.qty || 0
            return <div className="flex items-center justify-between gap-2 border-b py-2" key={item.id}>
              <button className="min-h-11 text-left" onClick={() => onOpenProduct(item)}>{item.name} · {item.unit}<br />{formatINR(item.price)} · {qty} in cart</button>
              <button className="min-h-11 min-w-11 font-bold" disabled={qty >= item.stock} onClick={() => onInc(item.id)}>{qty >= item.stock ? 'Unavailable' : 'Add'}</button>
            </div>
          })}
        </dialog>
        <p className="mt-3 border-t pt-3">Subtotal {formatINR(bill.subtotal)} · Delivery {formatINR(bill.delivery)}</p>
        {bill.savings > 0 && <p>Discount −{formatINR(bill.savings)}</p>}
        <p aria-live="polite" className="my-2 text-lg font-bold">Total {formatINR(bill.total)}</p>
        <p>Demo payment only. No money will be charged.</p>
        <button type="button" className="min-h-12 w-full" disabled={isPlacingOrder} onClick={onBack}>
          Edit cart
        </button>
        <button type="button" className="btn-emerald min-h-12 w-full" disabled={!count || !valid || isPlacingOrder} onClick={confirm}>
          {isPlacingOrder ? 'Saving order…' : 'Confirm order'}
        </button>
      </dialog>

      {/* Mobile / tablet checkout bar */}
      {lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-[var(--color-border)] bg-[var(--color-white)]/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => onStage('review')}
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
