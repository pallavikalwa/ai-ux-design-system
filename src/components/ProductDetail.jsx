import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  Info,
  RefreshCcw,
  Search,
  Share2,
  ShoppingBag,
  Star,
} from 'lucide-react'
import ProductImage from './ProductImage'
import { ITEMS, formatINR } from '../data/items'

const AISLE_SPECS = {
  Fresh: { temp: 'Chilled · 0–4°C', type: 'Farm fresh', life: '2 days (demo)' },
  Snacks: { temp: 'Room temperature', type: 'Snack item', life: '6 months (demo)' },
  Beauty: { temp: 'Cool & dry storage', type: 'Personal care', life: '24 months (demo)' },
  Electronics: { temp: 'Room temperature', type: 'Accessory', life: '1 year demo note' },
  Health: { temp: 'Room temperature', type: 'Daily care', life: '18 months (demo)' },
}

export default function ProductDetail({
  item,
  qty = 0,
  favorite = false,
  count = 0,
  cartTotal = 0,
  onBack,
  onToggleFav,
  onAddToCart,
  onOpenProduct,
  onViewCart,
  onSearch,
  onToast,
}) {
  const [unitIndex, setUnitIndex] = useState(0)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const maxStock = typeof item.stock === 'number' ? item.stock : item.inStock === false ? 0 : 99
  const outOfStock = maxStock <= 0 || item.inStock === false
  const remaining = Math.max(0, maxStock - qty)
  const specs = AISLE_SPECS[item.aisle] || AISLE_SPECS.Fresh

  const units = useMemo(() => {
    const base = { label: item.unit, qty: 1, price: item.price, mrp: item.mrp, note: 'Single pack' }
    const packMrp = item.mrp * 2
    const packPrice = Math.round(item.price * 2 * 0.96)
    const twin = { label: `2 × ${item.unit}`, qty: 2, price: packPrice, mrp: packMrp, note: 'Twin pack (4% off)' }
    return [base, twin]
  }, [item])

  const selected = units[unitIndex] || units[0]
  const exceedsStock = !outOfStock && selected.qty > remaining

  const alternatives = useMemo(
    () =>
      ITEMS.filter(
        (entry) =>
          entry.id !== item.id &&
          entry.aisle === item.aisle &&
          (typeof entry.stock === 'number' ? entry.stock > 0 : entry.inStock !== false),
      )
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3),
    [item],
  )

  const share = async () => {
    const title = `${item.name} · ${formatINR(item.price)}`
    const text = `${item.name} (${item.unit}) on QuickAI Demo`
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
      /* user cancelled share sheet */
    }
  }

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-30 px-4 py-3 lg:px-8">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFav(item.id)}
              aria-label={favorite ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
              aria-pressed={favorite}
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <Heart
                className={`h-5 w-5 ${
                  favorite ? 'fill-[var(--color-error)] text-[var(--color-error)]' : ''
                }`}
                strokeWidth={2}
              />
            </button>
            <button
              type="button"
              onClick={onSearch}
              aria-label="Search products"
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <Search className="h-5 w-5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={share}
              aria-label={`Share ${item.name}`}
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <Share2 className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1120px] px-4 pb-[180px] pt-4 lg:px-8 lg:pb-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          {/* Image surface (no grain over photos per DESIGN_SYSTEM.md) */}
          <section className="bento-card relative flex aspect-square max-h-[420px] w-full items-center justify-center overflow-hidden bg-[var(--color-white)] p-6 lg:sticky lg:top-24">
            <span className="absolute left-4 top-4 rounded-full border border-[var(--color-border)] bg-[var(--color-warm-ivory)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-primary)]">
              {item.veg ? 'Veg' : 'Non-veg'}
            </span>
            {outOfStock && (
              <span className="absolute bottom-4 left-4 rounded-full bg-[var(--color-text-primary)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-white)]">
                Out of stock
              </span>
            )}
            <ProductImage
              src={item.image}
              alt={item.name}
              emoji={item.emoji}
              badgeClassName={item.badge}
              className="h-[78%] w-[78%]"
              emojiClassName="text-[84px]"
            />
          </section>

          {/* Editorial details */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--color-fresh-mint)] px-3 py-1 text-[12px] font-semibold text-[var(--color-deep-forest)]">
                {outOfStock
                  ? 'Out of demo stock'
                  : typeof item.stock === 'number'
                    ? `${item.stock} in demo stock`
                    : 'Available (demo)'}
              </span>
              <span className="flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-white)] px-3 py-1 text-[12px] font-semibold tabular-nums text-[var(--color-text-primary)]">
                <Star className="h-3.5 w-3.5 fill-[var(--color-amber)] text-[var(--color-amber)]" />
                {item.rating.toFixed(1)}
              </span>
              <span className="flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-white)] px-3 py-1 text-[12px] font-medium text-[var(--color-text-secondary)]">
                <Info className="h-3.5 w-3.5" />
                Simulated fulfillment
              </span>
            </div>

            <p className="mt-4 text-[12px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              {item.brand} · {item.aisle}
            </p>
            <h1 className="mt-1 font-[var(--font-manrope)] text-[28px] font-bold leading-tight text-[var(--color-text-primary)]">
              {item.name}
            </h1>
            <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
              Unit: {item.unit} · Demo catalog pricing
            </p>

            {/* Unit selection */}
            <div className="mt-5">
              <h2 className="font-[var(--font-manrope)] text-[16px] font-semibold text-[var(--color-text-primary)]">
                Select Pack
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-3">
                {units.map((unit, i) => {
                  const active = unitIndex === i
                  const disabledUnit = !outOfStock && unit.qty > remaining
                  return (
                    <button
                      key={unit.label}
                      type="button"
                      disabled={disabledUnit}
                      onClick={() => setUnitIndex(i)}
                      aria-pressed={active}
                      className={`flex min-h-[96px] flex-col rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? 'border-[var(--color-emerald)] bg-[var(--color-fresh-mint)]/60'
                          : 'border-[var(--color-border)] bg-[var(--color-white)] hover:border-[var(--color-emerald)]/40'
                      } disabled:opacity-50`}
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-[var(--color-text-primary)]">
                          {unit.label}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            active
                              ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-white'
                              : 'border-[var(--color-border)] bg-[var(--color-white)]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </span>
                      <span className="mt-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
                        {unit.note}
                      </span>
                      <span className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-[16px] font-bold text-[var(--color-text-primary)]">
                          {formatINR(unit.price)}
                        </span>
                        {unit.mrp > unit.price && (
                          <span className="text-[12px] text-[var(--color-text-secondary)] line-through">
                            {formatINR(unit.mrp)}
                          </span>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Inline desktop CTA */}
            <div className="mt-5 hidden lg:flex lg:items-center lg:gap-3">
              <button
                type="button"
                onClick={() => onAddToCart && onAddToCart(item.id, selected.qty)}
                disabled={outOfStock || exceedsStock}
                className="btn-emerald flex h-12 flex-1 items-center justify-center gap-2 px-6 text-[15px] font-semibold"
              >
                <ShoppingBag className="h-5 w-5" />
                {outOfStock
                  ? 'Out of stock'
                  : exceedsStock
                    ? 'Stock limit reached'
                    : `Add to Cart · ${formatINR(selected.price)}`}
              </button>
              {count > 0 && (
                <button
                  type="button"
                  onClick={onViewCart}
                  className="flex h-12 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] px-5 text-[14px] font-semibold text-[var(--color-text-primary)]"
                >
                  View Cart ({count})
                </button>
              )}
            </div>

            {/* Expandable specs */}
            <div className="bento-card mt-5 p-4">
              <button
                type="button"
                onClick={() => setDetailsOpen((open) => !open)}
                aria-expanded={detailsOpen}
                className="flex min-h-[44px] w-full items-center justify-between text-left"
              >
                <span className="text-[14px] font-bold text-[var(--color-text-primary)]">
                  Product Details &amp; Storage
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-[var(--color-text-secondary)] transition-transform ${
                    detailsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {detailsOpen && (
                <dl className="mt-2 space-y-2 border-t border-[var(--color-border)] pt-3 text-[13px]">
                  {[
                    ['Brand', item.brand],
                    ['Unit', item.unit],
                    ['Aisle', item.aisle],
                    ['Storage', specs.temp],
                    ['Type', specs.type],
                    ['Shelf life', specs.life],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-3">
                      <dt className="text-[var(--color-text-secondary)]">{label}</dt>
                      <dd className="font-semibold text-[var(--color-text-primary)]">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="bento-card mt-3 flex items-center gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
                <RefreshCcw className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14px] font-bold text-[var(--color-text-primary)]">
                  Simulated store policy
                </p>
                <p className="text-[12px] text-[var(--color-text-secondary)]">
                  Demo catalog item — no real fulfillment or payment charges apply.
                </p>
              </div>
            </div>

            {/* Smart Alternatives (same aisle, in stock) */}
            {alternatives.length > 0 && (
              <section className="mt-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                  {outOfStock ? 'In-Stock Replacements' : 'Similar Alternatives'}
                </p>
                <h2 className="font-[var(--font-manrope)] text-[18px] font-bold text-[var(--color-text-primary)]">
                  Alternatives in {item.aisle}
                </h2>
                <div className="mt-3 space-y-2.5">
                  {alternatives.map((alt) => (
                    <div
                      key={alt.id}
                      className="bento-card flex items-center gap-3 p-3"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct && onOpenProduct(alt)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-warm-ivory)] p-1">
                          <ProductImage
                            src={alt.image}
                            alt={alt.name}
                            emoji={alt.emoji}
                            badgeClassName={alt.badge}
                            className="h-full w-full"
                            emojiClassName="text-xl"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold text-[var(--color-text-primary)]">
                            {alt.name}
                          </p>
                          <p className="text-[12px] tabular-nums text-[var(--color-text-secondary)]">
                            {alt.unit} · {formatINR(alt.price)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart && onAddToCart(alt.id, 1)}
                        className="btn-emerald h-11 shrink-0 px-3.5 text-[13px] font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Mobile / tablet sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-white)]/95 px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-[var(--color-text-secondary)]">
              {selected.label}
            </p>
            <p className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[20px] font-bold text-[var(--color-text-primary)]">
                {formatINR(selected.price)}
              </span>
              {selected.mrp > selected.price && (
                <span className="text-[12px] text-[var(--color-text-secondary)] line-through">
                  {formatINR(selected.mrp)}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddToCart && onAddToCart(item.id, selected.qty)}
            disabled={outOfStock || exceedsStock}
            className="btn-emerald flex h-12 shrink-0 items-center gap-2 px-5 text-[14px] font-semibold"
          >
            <ShoppingBag className="h-4 w-4" />
            {outOfStock ? 'Out of stock' : exceedsStock ? 'Stock max' : 'Add to Cart'}
            {!outOfStock && qty > 0 && (
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
                {qty}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
