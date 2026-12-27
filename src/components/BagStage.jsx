import { useQuickAiStore } from '../store/useQuickAiStore'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Minus, Plus, ReceiptText, X } from 'lucide-react'
import ProductImage from './ProductImage'
import CartPairs from './CartPairs'
import BrandedBag from './BrandedBag'
import { ITEMS, formatINR } from '../data/items'

import DeliveryPicker, { CheckoutSelect } from './DeliveryPicker'
import { deliveryLabel, deliverySnapshot } from '../lib/delivery'

export default function BagStage({
  lines,
  session,
  bill,
  count,
  stage, onStage, onOpenProduct,
  onInc,
  onDec,
  onBack,
  onFinalize,
  isPlacingOrder = false,
  addresses, address, onAddress, addressValid,
  addressLabel = 'HOME · Demo address',
}) {
  const [removed, setRemoved] = useState(null)
  const [notice, setNotice] = useState('')
  const restore = useQuickAiStore(s => s.addQuantity)
  function decrease(item, qty, all = false) {
    setNotice('')
    if (all || qty === 1) setRemoved({ item, qty })
    onDec(item.id, all)
  }
  const undo = removed && <div role="status" className="flex flex-wrap items-center justify-between gap-1 text-sm">
    Removed {removed.qty} × {removed.item.name}
    <button className="min-h-11 px-2 font-bold" disabled={isPlacingOrder}
      onClick={() => {
        const result = restore(removed.item.id, removed.qty)
        setRemoved(null)
        if (!result.ok || result.capped) setNotice('Restored up to the available stock limit.')
      }}>Undo</button>
  </div>
  const destination = <CheckoutSelect label="Change address" value={address?.id || ''}
    display={addressLabel + (address?.pincode ? ', ' + address.pincode : '')} onChange={onAddress}>
    {addresses.map(a => <option key={a.id} value={a.id}>{[a.label, a.line1, a.line2, a.city, a.pincode].filter(Boolean).join(', ')}</option>)}
  </CheckoutSelect>
  const [payment, setPayment] = useState('Cash on delivery')
  const [query, setQuery] = useState('')
  const matches = ITEMS.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
  const catalogue = useRef(null)
  const review = useRef(null)
  const delivery = useQuickAiStore(s => s.deliveryDraft)
  const setDelivery = useQuickAiStore(s => s.setDeliveryDraft)
  const deliverySection = useRef(null)
  useLayoutEffect(() => {
    const reviewing = stage === 'review' || stage === 'catalogue'
    if (stage !== 'catalogue' && catalogue.current.open) catalogue.current.close()
    if (!reviewing && review.current.open) review.current.close()
    if (reviewing && !review.current.open) {
      // Browser Forward can revisit a review after a date change or expiry.
      if (!addressValid || !deliverySnapshot(delivery)) {
        onBack()
        return
      }
      review.current.showModal()
    }
    if (stage === 'catalogue' && !catalogue.current.open) catalogue.current.showModal()
  }, [stage])
  const cancel = event => {
    event.stopPropagation()
    event.preventDefault()
    onBack()
  }
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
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
  const ids = lines.map(line => line.item.id)
  const picker = <DeliveryPicker value={delivery} now={now} onChange={setDelivery} />
  function requestReview() {
    const current = new Date()
    setNow(current)
    if (addressValid && deliverySnapshot(delivery, current)) {
      onStage('review')
      return
    }
    const section = deliverySection.current
    const target = section.querySelector(addressValid ? '[role="status"]' : '[role="alert"]')
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'center' })
  }
  function confirm() {
    const current = new Date()
    setNow(current)
    if (deliverySnapshot(delivery, current)) onFinalize(delivery, payment)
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
              <h1 className="font-[var(--font-manrope)] text-[1.375rem] font-bold leading-tight text-[var(--color-text-primary)]">
                Cart
              </h1>
            </div>
          </div>
          <span className="glass-pill rounded-full px-3 py-1.5 text-xs font-bold tabular-nums text-[var(--color-text-primary)]">
            {count} {count === 1 ? 'item' : 'items'}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-[1040px] px-4 pb-[160px] pt-5 lg:px-8 lg:pb-12">
        {stage === 'bag' && (undo || <p role="status">{notice}</p>)}
        {lines.length === 0 ? (
          <div className="bento-card paper-grain mx-auto max-w-[420px] p-8 text-center">
            <div className="relative z-[2] mx-auto h-36 w-36">
              <BrandedBag alt="QuickAI Bag" className="h-full w-full" />
            </div>
            <h2 className="mt-4 font-[var(--font-manrope)] text-xl font-bold text-[var(--color-text-primary)]">
              Your cart is empty
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Add products to review your subtotal and fees.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="btn-emerald mt-5 h-12 px-6 text-sm font-semibold"
            >
              Browse items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.9fr] lg:items-start">
            {/* Cart items */}
            <section className="space-y-4">
              {destination}

              <div className="bento-card p-4">
                <h2 className="font-[var(--font-manrope)] text-base font-bold text-[var(--color-text-primary)]">
                  Items in Cart
                </h2>
                <div className="mt-2 divide-y divide-[var(--color-border)]">
                  {lines.map(({ item, qty }) => {
                    const maxStock = typeof item.stock === 'number' ? item.stock : 99
                    return (
                      <div key={item.id} className="flex flex-wrap items-center gap-3 py-3">
                        <label htmlFor={'cart-detail-' + item.id} className="cursor-pointer flex size-16 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warm-ivory)] p-1">
                          <ProductImage
                            src={item.image}
                            alt={item.name}
                            emoji={item.emoji}
                            badgeClassName={item.badge}
                            className="h-full w-full"
                            emojiClassName="text-2xl"
                          />
                        </label>
                        <div className="min-w-24 flex-1">
                          <button id={'cart-detail-' + item.id} onClick={() => onOpenProduct(item)} className="min-h-11 text-left text-sm font-semibold text-[var(--color-text-primary)]">
                            {item.name}
                          </button>
                          <p className="text-xs tabular-nums text-[var(--color-text-secondary)]">
                            {formatINR(item.price)} · {item.unit}
                            {typeof item.stock === 'number' ? ` · ${item.stock} left` : ''}
                          </p>
                          <button className="min-h-11 text-sm text-[var(--color-error)]" aria-label={'Remove ' + item.name + ' from Cart'} onClick={() => decrease(item, qty, true)}>Remove</button>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <div className="flex h-11 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)]">
                            <button
                              type="button"
                              onClick={() => decrease(item, qty)}
                              aria-label={`Remove one ${item.name}`}
                              className="flex h-11 w-11 items-center justify-center rounded-l-xl text-[var(--color-text-primary)] hover:bg-[var(--color-warm-oat)]"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                            <span className="min-w-[20px] text-center text-sm font-bold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onInc(item.id)}
                              disabled={qty >= maxStock}
                              aria-label={`Add one more ${item.name}`}
                              className="flex h-11 w-11 items-center justify-center rounded-r-xl text-[var(--color-text-primary)] hover:bg-[var(--color-warm-oat)] disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                          </div>
                          <span className="w-[58px] text-right text-sm font-bold tabular-nums text-[var(--color-text-primary)]">
                            {formatINR(item.price * qty)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bento-card p-4">
                <div ref={deliverySection}>
                  {!addressValid && <p tabIndex={-1} role="alert" className="text-[var(--color-error)]">Choose or add an address with a six-digit PIN in Profile.</p>}
                  {picker}
                </div>
              </div>
              <CartPairs ids={ids} lines={lines} budget={session.budget}
                blocked={new Set([...ids, ...session.pantryItems])} onSelect={onOpenProduct} />
            </section>

            {/* Summary */}
            <aside className="bento-card paper-grain p-5 lg:sticky lg:top-24">
              <div className="relative z-[2]">
                <h2 className="font-[var(--font-manrope)] text-lg font-bold text-[var(--color-text-primary)]">
                  Order Summary
                </h2>
                <div className="mt-4 space-y-2.5 text-sm">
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
                    <p className="rounded-xl bg-[var(--color-fresh-mint)] px-3 py-2 text-xs font-medium text-[var(--color-deep-forest)]">
                      Add <span className="font-bold tabular-nums">{formatINR(bill.missingForFree)}</span> more for free delivery.
                    </p>
                  )}
                  <div className="flex items-center justify-between border-t border-dashed border-[var(--color-border)] pt-3 text-lg font-bold text-[var(--color-text-primary)]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatINR(bill.total)}</span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                  Simulated checkout only — no real payment is collected.
                </p>

                <button
                  type="button"
                  onClick={requestReview}
                  disabled={isPlacingOrder}
                  className="btn-emerald mt-4 hidden h-12 w-full items-center justify-center gap-2 text-base font-semibold lg:flex"
                >
                  <ReceiptText className="h-5 w-5" />
                  Review order
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <dialog onCancel={cancel} ref={review} aria-labelledby="review-title" className="order-review bento-card m-auto w-[min(480px,94vw)] p-4 text-sm sm:p-6 tabular-nums backdrop:bg-black/30">
        <button aria-label="Close review" className="float-right grid size-11 place-items-center" onClick={onBack}><X /></button>
        <h2 id="review-title" className="text-2xl font-bold text-[var(--color-deep-forest)]">Final review</h2>
        <div className="review-body">
          {destination}
          <details className="group mb-3 border-y py-2">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
              Edit delivery <span className="group-open:hidden">· {valid ? deliveryLabel(valid) : 'Choose a valid window'}<small className="block font-normal">Simulated scheduling · Local time</small></span>
            </summary>
            {picker}
          </details>
          <CheckoutSelect label="Demo payment" value={payment} onChange={setPayment}>
            <option>Cash on delivery</option><option>UPI (prototype)</option>
          </CheckoutSelect>
          <h3 className="mt-4 text-base font-bold">Your items ({count})</h3>
          {!count && <p role="status">Add products to confirm your order.</p>}
          <ul>
            {lines.map(({ item, qty }) => (
              <li key={item.id} className="border-b py-2">
                <div className="flex items-center justify-between gap-2 font-semibold"><button className="min-h-11 text-left" onClick={() => onOpenProduct(item)}>{item.name}</button>{formatINR(item.price * qty)}</div>
                <div className="flex flex-wrap items-center gap-2">
                  <button className="size-11 rounded-xl bg-[var(--color-warm-ivory)]" aria-label={'Decrease ' + item.name} onClick={() => decrease(item, qty)}>−</button>
                  {qty}
                  <button className="size-11 rounded-xl bg-[var(--color-warm-ivory)]" aria-label={'Increase ' + item.name} disabled={qty >= item.stock} onClick={() => onInc(item.id)}>+</button>
                  <button className="ml-auto min-h-11 text-[var(--color-error)]" aria-label={'Remove ' + item.name + ' from Cart'} onClick={() => decrease(item, qty, true)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <button className="min-h-11 font-bold text-[var(--color-emerald)]" onClick={() => onStage('catalogue')}>Add more products</button>
          <dialog onCancel={cancel} ref={catalogue} className="bento-card m-auto w-[min(420px,90vw)] p-4 backdrop:bg-black/30" aria-labelledby="catalogue-title">
            <h3 id="catalogue-title" className="text-base font-bold">Add products</h3>
            <div className="sticky top-0 flex gap-2 bg-white py-1">
              <input type="search" className="min-w-0 flex-1 rounded-xl border px-2" aria-label="Search catalogue" placeholder="Search catalogue" value={query} onChange={e => setQuery(e.target.value)} />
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
          <dl className="grid grid-cols-[1fr_auto] gap-2 border-t pt-3">
            <dt>Subtotal</dt><dd>{formatINR(bill.subtotal)}</dd>
            <dt>Delivery</dt><dd>{formatINR(bill.delivery)}</dd>
            {bill.savings > 0 && <><dt>Discount</dt><dd>−{formatINR(bill.savings)}</dd></>}
          </dl>
          <p className="text-[var(--color-text-secondary)]">Demo payment only. No money will be charged.</p>
          <button type="button" className="min-h-12 w-full" disabled={isPlacingOrder} onClick={onBack}>
            Edit cart
          </button>
        </div>
        <footer className="pt-2">
          {undo || <span role="status">{notice}</span>}
          <p aria-live="polite" className="mb-2 border-t pt-2 text-xl font-bold text-[var(--color-deep-forest)]">Total {formatINR(bill.total)}</p>
          <button type="button" className="btn-emerald min-h-12 w-full" disabled={!count || !addressValid || !valid || isPlacingOrder} onClick={confirm}>
            {isPlacingOrder ? 'Saving order…' : 'Confirm order'}
          </button>
        </footer>
      </dialog>

      {/* Mobile / tablet checkout bar */}
      {lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(var(--nav-height)+env(safe-area-inset-bottom))] z-30 border-t border-[var(--color-border)] bg-[var(--color-white)]/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={requestReview}
            disabled={isPlacingOrder}
            className="btn-emerald mx-auto flex h-12 w-full max-w-[640px] flex-wrap items-center justify-between px-4 text-sm font-semibold"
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
