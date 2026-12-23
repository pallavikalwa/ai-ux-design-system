import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Minus, Plus, ReceiptText, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

const DROP_START = 700
const DROP_STAGGER = 420
const DROP_DURATION = 1900
const DROP_SETTLE = 1670
const DELIVERY_SLOTS = ['Now · 11 min', 'In 30 min', 'In 1 hour']

export default function BagStage({ lines, bill, count, onInc, onDec, onBack, onFinalize }) {
  const [packKey, setPackKey] = useState(0)
  const [drops, setDrops] = useState([])
  const [landed, setLanded] = useState(0)
  const [slot, setSlot] = useState(0)
  const [bagFailed, setBagFailed] = useState(false)
  const timers = useRef([])

  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    const snapshot = lines.filter((line) => line.qty > 0)
    setDrops(snapshot)
    setLanded(0)
    snapshot.forEach((line, i) => {
      timers.current.push(
        setTimeout(() => setLanded(i + 1), DROP_START + DROP_STAGGER * i + DROP_SETTLE),
      )
    })
    if (snapshot.length > 0) {
      timers.current.push(
        setTimeout(
          () => setDrops([]),
          DROP_START + DROP_STAGGER * (snapshot.length - 1) + DROP_DURATION + 120,
        ),
      )
    }
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packKey, lines.length])

  const allLanded = lines.length > 0 && landed >= lines.length

  return (
    <div className="animate-slide-in-right absolute inset-0 z-40 flex flex-col bg-canvas">
      {/* header */}
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to home"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-700 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)] transition active:scale-90"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <div className="text-center">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-600">Pre-confirm preview</p>
          <h2 className="text-[17px] font-extrabold leading-tight tracking-tight text-neutral-900">Your Bag</h2>
        </div>
        <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-white px-3 text-[11.5px] font-extrabold text-neutral-700 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)]">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-32">
        {lines.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center pb-16 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-emerald-100 to-emerald-50 text-5xl ring-1 ring-black/5 shadow-[0_18px_30px_-18px_rgba(23,24,26,0.4)]">
              🛍️
            </div>
            <h3 className="mt-4 text-[16px] font-extrabold text-neutral-900">Your bag is empty</h3>
            <p className="mt-1 max-w-[220px] text-[12px] font-medium text-neutral-500">
              Add a few fresh picks and they will drop right in here.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-4 flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-6 text-[12.5px] font-bold text-white shadow-[0_18px_30px_-14px_rgba(91,77,245,0.95)] transition active:scale-95"
            >
              Browse items
            </button>
          </div>
        ) : (
          <>
            {/* 3D packing stage: transparent canvas, bag anchored bottom-centre */}
            <div className="relative mt-1 h-[318px] overflow-hidden rounded-[2rem]">
              {/* status chip */}
              <div
                className={`absolute left-1 top-0 z-20 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-bold transition-colors duration-300 ${
                  allLanded
                    ? 'bg-emerald-500 text-white shadow-[0_12px_22px_-10px_rgba(16,185,129,0.95)]'
                    : 'bg-white/90 text-neutral-600 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)]'
                }`}
              >
                {allLanded ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    Bag packed · ready to go
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
                    Packing your bag…
                  </>
                )}
              </div>

              {/* replay button in the corner */}
              <button
                type="button"
                onClick={() => setPackKey((k) => k + 1)}
                aria-label="Replay packing animation"
                className="absolute right-1 top-0 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-neutral-600 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)] transition hover:text-emerald-600 active:scale-90"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              {/* soft ambient contact shadow under the bag */}
              <span className="absolute bottom-3 left-1/2 z-0 h-8 w-56 -translate-x-1/2 rounded-[50%] bg-neutral-900/20 blur-2xl" />
              <span className="absolute bottom-1 left-1/2 z-0 h-4 w-36 -translate-x-1/2 rounded-[50%] bg-emerald-900/15 blur-lg" />

              {/* ordered items float in an arc above the open rim, then drop behind the front lip */}
              {drops.map(({ item }, i) => {
                const n = drops.length
                const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1
                const x = Math.round(t * 112)
                const y = Math.round(24 + Math.abs(t) * 20)
                return (
                  <div
                    key={`${packKey}-${item.id}`}
                    className="animate-drop absolute z-0 flex h-14 w-14 items-center justify-center rounded-[1.05rem] bg-white ring-1 ring-black/[0.06] shadow-[0_14px_24px_-12px_rgba(23,24,26,0.45)]"
                    style={{
                      left: `calc(50% + ${x}px - 28px)`,
                      top: `${y}px`,
                      '--dx': `${-x}px`,
                      '--dy': `${150 - (y - 24)}px`,
                      animationDelay: `0ms, ${DROP_START + i * DROP_STAGGER}ms`,
                    }}
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      emoji={item.emoji}
                      badgeClassName={item.badge}
                      className="h-11 w-11 rounded-[0.85rem]"
                      emojiClassName="text-2xl"
                    />
                    {/* subtle motion line under each floating item */}
                    <span className="absolute left-1/2 top-full mt-0.5 h-3 w-px -translate-x-1/2 bg-gradient-to-b from-neutral-400/60 to-transparent" />
                    <span className="absolute left-1/2 top-full mt-0.5 h-2 w-px -translate-x-[5px] rotate-[14deg] bg-gradient-to-b from-neutral-400/35 to-transparent" />
                    <span className="absolute left-1/2 top-full mt-0.5 h-2 w-px translate-x-[5px] -rotate-[14deg] bg-gradient-to-b from-neutral-400/35 to-transparent" />
                  </div>
                )
              })}

              {/* 3D bag anchored bottom-centre, in front of the falling items */}
              <div className="absolute bottom-0 left-1/2 z-10 flex h-[244px] w-[244px] -translate-x-1/2 items-end justify-center">
                {bagFailed ? (
                  <ShoppingBag className="mb-6 h-36 w-36 text-emerald-500" strokeWidth={1.4} />
                ) : (
                  <img
                    src="/images/bag.png"
                    alt="QuickAI grocery bag"
                    draggable={false}
                    onError={() => setBagFailed(true)}
                    className="h-full w-full select-none object-contain drop-shadow-[0_20px_18px_rgba(23,24,26,0.16)]"
                  />
                )}
              </div>
            </div>

            {/* delivery time */}
            <section className="mt-3 rounded-[1.5rem] bg-white px-3.5 py-3 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
              <p className="px-0.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-accent">
                Choose Delivery Time
              </p>
              <div className="mt-2 flex gap-2">
                {DELIVERY_SLOTS.map((label, i) => {
                  const active = slot === i
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setSlot(i)}
                      aria-pressed={active}
                      className={`h-9 flex-1 rounded-full px-1 text-[10.5px] font-bold transition-all duration-200 ${
                        active
                          ? 'bg-accent text-white shadow-[0_12px_22px_-10px_rgba(91,77,245,0.95)]'
                          : 'bg-[#F7F5F2] text-neutral-600 ring-1 ring-black/5 hover:text-accent'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </section>

            {/* itemized checklist */}
            <section className="mt-3 rounded-[1.7rem] bg-white p-3 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
              <div className="flex items-center justify-between px-1 pb-1">
                <h3 className="text-[12.5px] font-extrabold tracking-tight text-neutral-900">Packing checklist</h3>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400">
                  {allLanded ? 'All packed' : `${Math.min(landed, lines.length)} of ${lines.length} packed`}
                </span>
              </div>

              <div className="divide-y divide-dashed divide-neutral-200">
                {lines.map(({ item, qty }, i) => {
                  const packed = i < landed
                  return (
                    <div key={item.id} className="animate-rise flex items-center gap-2 py-2.5">
                      <div className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.95rem] bg-gradient-to-br ${item.tint} ring-1 ring-black/5`}>
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          emoji={item.emoji}
                          badgeClassName={item.badge}
                          className="h-10 w-10 rounded-lg"
                          emojiClassName="text-[22px]"
                        />
                        {packed && (
                          <span className="animate-pop absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 pl-0.5">
                        <p className="truncate text-[12.5px] font-bold text-neutral-900">{item.name}</p>
                        <p className="text-[10.5px] font-semibold text-neutral-400">
                          {formatINR(item.price)} · {item.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex h-8 items-center rounded-full bg-neutral-100 ring-1 ring-black/5">
                          <button
                            type="button"
                            onClick={() => onDec(item.id)}
                            aria-label={`Remove one ${item.name}`}
                            className="flex h-8 w-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-white active:scale-90"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={2.8} />
                          </button>
                          <span className="min-w-[14px] text-center text-[12px] font-extrabold tabular-nums">{qty}</span>
                          <button
                            type="button"
                            onClick={() => onInc(item.id)}
                            aria-label={`Add one more ${item.name}`}
                            className="flex h-8 w-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-white active:scale-90"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
                          </button>
                        </div>
                        <span className="w-[40px] text-right text-[12px] font-extrabold tabular-nums text-neutral-900">
                          {formatINR(item.price * qty)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* bill preview */}
              <div className="mt-1 space-y-1.5 border-t border-dashed border-neutral-200 px-1 pt-3 text-[11.5px]">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-500">Subtotal</span>
                  <span className="font-bold tabular-nums text-neutral-800">{formatINR(bill.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-500">Delivery fee</span>
                  <span className={`font-bold tabular-nums ${bill.delivery === 0 ? 'text-emerald-600' : 'text-neutral-800'}`}>
                    {bill.delivery === 0 ? 'FREE' : formatINR(bill.delivery)}
                  </span>
                </div>
                {bill.savings > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-neutral-500">Smart savings</span>
                    <span className="font-bold tabular-nums text-emerald-600">-{formatINR(bill.savings)}</span>
                  </div>
                )}
                {!bill.eligible && (
                  <p className="mt-1 rounded-xl bg-accent/10 px-2.5 py-2 text-[10.5px] font-semibold text-accent ring-1 ring-accent/15">
                    Add {formatINR(bill.missingForFree)} more for FREE delivery and ₹40 smart savings.
                  </p>
                )}
                <div className="flex items-center justify-between pt-1.5 text-[14px] font-extrabold text-neutral-900">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(bill.total)}</span>
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      {/* sticky CTA */}
      {lines.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-4 pb-4 pt-9">
          <button
            type="button"
            onClick={onFinalize}
            className="pointer-events-auto flex h-[52px] w-full items-center justify-between gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-5 text-white shadow-[0_22px_40px_-16px_rgba(91,77,245,0.95)] transition active:scale-[0.98]"
          >
            <span className="flex items-center gap-2 text-[13px] font-bold">
              <ReceiptText className="h-[18px] w-[18px]" />
              Finalize &amp; Generate Receipt
            </span>
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-[12px] font-extrabold tabular-nums">
              {formatINR(bill.total)}
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
