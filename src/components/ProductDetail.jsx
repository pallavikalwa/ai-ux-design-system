import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Heart,
  RefreshCcw,
  Search,
  Share2,
  ShoppingBag,
  Star,
  Store,
} from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

const AISLE_SPECS = {
  Fresh: { temp: 'Chilled · 0–4°C', flavour: 'Farm fresh', life: '2 days' },
  Snacks: { temp: 'Room temperature', flavour: 'Crisp & savoury', life: '6 months' },
  Beauty: { temp: 'Cool & dry storage', flavour: 'Skin friendly', life: '24 months' },
  Electronics: { temp: 'Room temperature', flavour: 'Fast charge', life: '1 year warranty' },
  Health: { temp: 'Room temperature', flavour: 'Daily use', life: '18 months' },
}

const SLIDE_TINTS = [
  'from-white via-white to-white',
  'from-emerald-50/70 via-white to-white',
  'from-amber-50/60 via-white to-white',
]

export default function ProductDetail({
  item,
  qty = 0,
  favorite = false,
  count = 0,
  cartTotal = 0,
  onBack,
  onToggleFav,
  onAddToCart,
  onViewCart,
  onSearch,
  onToast,
}) {
  const [unitIndex, setUnitIndex] = useState(0)
  const [slide, setSlide] = useState(0)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const outOfStock = item.inStock === false
  const specs = AISLE_SPECS[item.aisle] || AISLE_SPECS.Fresh

  const units = useMemo(() => {
    const base = { label: item.unit, qty: 1, price: item.price, mrp: item.mrp, note: 'Single pack' }
    const packMrp = item.mrp * 2
    const packPrice = Math.round(item.price * 2 * 0.96)
    const twin = { label: `2 × ${item.unit}`, qty: 2, price: packPrice, mrp: packMrp, note: 'Twin pack' }
    return [base, twin]
  }, [item])

  const selected = units[unitIndex] || units[0]
  const offPct = Math.max(0, Math.round((1 - selected.price / selected.mrp) * 100))

  const chips = [
    `Temp · ${specs.temp}`,
    `Type · ${specs.flavour}`,
    `Shelf life · ${specs.life}`,
  ]

  const share = async () => {
    const title = `${item.name} · ${formatINR(item.price)}`
    const text = `${item.name} (${item.unit}) on QuickAI`
    try {
      if (navigator.share) {
        await navigator.share({ title, text })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${window.location.origin}/?item=${item.id}`)
        onToast && onToast('Product link copied')
      } else {
        onToast && onToast('Share is not available')
      }
    } catch {
      /* user closed the share sheet */
    }
  }

  return (
    <div className="animate-slide-in-right paper-bg absolute inset-0 z-[45] flex flex-col">
      {/* top sticky bar */}
      <header className="glass-header sticky top-0 z-30 flex items-center justify-between px-4 pb-3 pt-3.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFav(item.id)}
            aria-label={favorite ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            aria-pressed={favorite}
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
          >
            <Heart
              className={`h-[18px] w-[18px] ${favorite ? 'fill-rose-500 text-rose-500' : ''}`}
              strokeWidth={2.2}
            />
          </button>
          <button
            type="button"
            onClick={onSearch}
            aria-label="Search products"
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={share}
            aria-label={`Share ${item.name}`}
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
          >
            <Share2 className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-4 pb-[200px]">
        {/* hero image with dot carousel */}
        <section
          className={`relative mt-3 flex h-[248px] items-center justify-center overflow-hidden rounded-[1.75rem] border border-white/70 bg-gradient-to-br ${item.tint}`}
        >
          <div
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${SLIDE_TINTS[slide]}`}
            aria-hidden="true"
          />
          <span className="pointer-events-none absolute bottom-9 left-1/2 h-4 w-40 -translate-x-1/2 rounded-[50%] bg-black/10 blur-[7px]" />

          {/* veg / dietary badge */}
          <span className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1 text-[9.5px] font-extrabold uppercase tracking-wide text-neutral-700 ring-1 ring-black/5 shadow-sm backdrop-blur">
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border-[1.5px] bg-white ${
                item.veg ? 'border-emerald-600' : 'border-rose-600'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
            </span>
            {item.veg ? 'Veg' : 'Non-veg'}
          </span>

          {outOfStock && (
            <span className="absolute bottom-3 left-3 z-10 rounded-full bg-neutral-900/85 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-wide text-white">
              Out of stock
            </span>
          )}

          <div
            className="h-[200px] w-[200px] transition-transform duration-500 ease-out"
            style={{
              transform: `rotate(${[-3, 0, 3][slide]}deg) scale(${[1, 1.05, 0.97][slide]})`,
            }}
          >
            <ProductImage
              src={item.image}
              alt={item.name}
              emoji={item.emoji}
              badgeClassName={item.badge}
              className="h-full w-full"
              emojiClassName="text-[72px]"
              imgClassName="drop-shadow-[0_26px_22px_rgba(23,24,26,0.22)]"
            />
          </div>

          {/* dot carousel indicators */}
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
            {[0, 1, 2].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setSlide(dot)}
                aria-label={`Show product image ${dot + 1}`}
                aria-current={slide === dot}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  slide === dot ? 'w-5 bg-emerald-500' : 'w-1.5 bg-stone-300 hover:bg-stone-400'
                }`}
              />
            ))}
          </div>
        </section>

        {/* quick spec chips */}
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
          {chips.map((chip) => (
            <span
              key={chip}
              className="flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border border-stone-200/70 bg-white/75 px-3 text-[10.5px] font-bold text-neutral-700 shadow-sm backdrop-blur"
            >
              {chip}
            </span>
          ))}
          <button
            type="button"
            onClick={() => setDetailsOpen((open) => !open)}
            aria-expanded={detailsOpen}
            className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-3 text-[10.5px] font-extrabold text-emerald-700 ring-1 ring-emerald-500/20 transition hover:bg-emerald-100 active:scale-95"
          >
            View details
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${detailsOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {detailsOpen && (
          <div className="bento-card animate-rise mt-2 space-y-1.5 rounded-2xl p-3 text-[11px]">
            {[
              ['Brand', item.brand],
              ['Unit', item.unit],
              ['Aisle', item.aisle],
              ['Storage', specs.temp],
              ['Shelf life', specs.life],
              ['Seller', 'QuickAI Fresh Hub, Hyderabad'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-3">
                <span className="font-medium text-stone-600">{label}</span>
                <span className="text-right font-bold text-neutral-900">{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* ETA, rating, title */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700 ring-1 ring-emerald-500/15">
            <Clock className="h-3.5 w-3.5" />
            Delivery in 10 mins
          </span>
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-700 ring-1 ring-amber-500/20">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {item.rating.toFixed(1)}
            <span className="font-semibold text-amber-700/75">({120 + Math.round(item.popularity * 3)})</span>
          </span>
        </div>
        <h1 className="mt-2 text-[21px] font-extrabold leading-tight tracking-tight text-neutral-900">
          {item.name}
        </h1>
        <p className="mt-1 text-[11.5px] font-medium text-stone-600">
          {item.brand} · {item.unit}
        </p>

        {/* select unit */}
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-700">Pick a pack</p>
            <h2 className="text-[15px] font-extrabold tracking-tight text-neutral-900">Select Unit</h2>
          </div>
          <span className="text-[10px] font-semibold text-stone-600">Inclusive of all taxes</span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2.5">
          {units.map((unit, i) => {
            const active = unitIndex === i
            const off = Math.max(0, Math.round((1 - unit.price / unit.mrp) * 100))
            return (
              <button
                key={unit.label}
                type="button"
                onClick={() => setUnitIndex(i)}
                aria-pressed={active}
                className={`relative flex flex-col rounded-2xl p-3 text-left transition-all duration-200 ${
                  active
                    ? 'border border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500/20 shadow-[0_14px_26px_-16px_rgba(16,185,129,0.9)]'
                    : 'bento-card hover:-translate-y-0.5'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-extrabold leading-tight text-neutral-900">{unit.label}</span>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                      active ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-stone-300 bg-white'
                    }`}
                  >
                    {active && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
                  </span>
                </span>
                <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-wide text-stone-600">
                  {unit.note}
                </span>
                <span className="mt-2 flex items-baseline gap-1.5 leading-none">
                  <span className="text-[16px] font-extrabold tracking-tight text-neutral-900">
                    {formatINR(unit.price)}
                  </span>
                  <span className="text-[10.5px] font-semibold text-stone-600 line-through">
                    {formatINR(unit.mrp)}
                  </span>
                </span>
                {off > 0 && (
                  <span className="mt-1.5 inline-block w-fit rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#10B981] ring-1 ring-emerald-500/20">
                    {off}% OFF on MRP
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* brand row */}
        <button
          type="button"
          onClick={onSearch}
          className="bento-card mt-3 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/15">
            <Store className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-stone-600">
              Brand
            </span>
            <span className="mt-0.5 block truncate text-[12.5px] font-extrabold text-neutral-900">
              {item.brand}
            </span>
            <span className="mt-0.5 block text-[10.5px] font-bold text-emerald-700">Explore all products ›</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-stone-600" />
        </button>

        {/* return / replacement policy row */}
        <div className="bento-card mt-2.5 flex items-center gap-3 rounded-2xl p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/15">
            <RefreshCcw className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-extrabold text-neutral-900">
              Easy returns &amp; replacement
            </span>
            <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600">
              No-questions-asked within 24 hours of delivery
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-stone-600" />
        </div>

        <p className="mt-5 text-center text-[10.5px] font-medium text-stone-600">
          QuickAI · Fresh groceries in 10 minutes
        </p>
      </div>

      {/* fixed bottom sticky bar + floating View cart pill */}
      <div className="absolute inset-x-0 bottom-0 z-30">
        {count > 0 && (
          <div className="pointer-events-none flex justify-center pb-2">
            <button
              type="button"
              onClick={onViewCart}
              aria-label={`View cart, ${count} ${count === 1 ? 'item' : 'items'}, ${formatINR(cartTotal)}`}
              className="pointer-events-auto flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 text-[11.5px] font-extrabold text-white shadow-[0_16px_30px_-12px_rgba(16,185,129,0.9)] transition active:scale-[0.98]"
            >
              <ShoppingBag className="h-4 w-4" />
              View Cart · {count} {count === 1 ? 'item' : 'items'} · {formatINR(cartTotal)}
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.8} />
            </button>
          </div>
        )}

        <div className="border-t border-stone-200/60 bg-white/85 px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-bold text-stone-600">
                {selected.label} · {selected.note}
              </p>
              <p className="mt-0.5 flex items-baseline gap-1.5 leading-none">
                <span className="text-[22px] font-extrabold tracking-tight text-neutral-900">
                  {formatINR(selected.price)}
                </span>
                <span className="text-[12px] font-semibold text-stone-600 line-through">
                  {formatINR(selected.mrp)}
                </span>
              </p>
              <p className="mt-1 text-[9.5px] font-medium text-stone-600">Inclusive of all taxes</p>
            </div>

            <button
              type="button"
              onClick={() => onAddToCart && onAddToCart(item.id, selected.qty)}
              disabled={outOfStock}
              className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#10B981] px-5 text-[13px] font-extrabold text-white shadow-[0_18px_32px_-14px_rgba(16,185,129,0.95)] transition hover:scale-[1.03] hover:bg-[#059669] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:shadow-none disabled:hover:scale-100"
            >
              <ShoppingBag className="h-[17px] w-[17px]" />
              {outOfStock ? 'Out of stock' : 'Add to cart'}
              {!outOfStock && qty > 0 && (
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums">
                  {qty}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
