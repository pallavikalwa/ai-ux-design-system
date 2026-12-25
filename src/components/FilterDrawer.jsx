import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react'
import Sheet from './Sheet'
import {
  BRANDS,
  BUDGET_MAX_RUPEES,
  BUDGET_MIN_RUPEES,
  DEFAULT_FILTERS,
  DISCOUNT_OPTIONS,
  SIZE_BUCKETS,
} from '../data/filters'

const MIN_PRICE_GAP = 20

function Section({ title, hint, children }) {
  return (
    <section className="mt-4 first:mt-0">
      <div className="flex items-baseline justify-between">
        <h4 className="text-[13px] font-bold tracking-tight text-[var(--color-text-primary)]">{title}</h4>
        {hint && (
          <span className="text-[12px] font-medium tabular-nums text-[var(--color-text-secondary)]">
            {hint}
          </span>
        )}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  )
}

function Chip({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition active:scale-95 ${
        active
          ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
          : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
      }`}
    >
      {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
      {label}
    </button>
  )
}

export default function FilterDrawer({ filters, onChange, onReset, resultCount, onClose }) {
  const toggleIn = (list, value) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  const clampMin = (value) => {
    const next = Math.max(BUDGET_MIN_RUPEES, Number(value) || BUDGET_MIN_RUPEES)
    return Math.min(next, filters.maxPrice - MIN_PRICE_GAP)
  }
  const clampMax = (value) => {
    const next = Math.min(BUDGET_MAX_RUPEES, Number(value) || BUDGET_MAX_RUPEES)
    return Math.max(next, filters.minPrice + MIN_PRICE_GAP)
  }

  return (
    <Sheet
      title="Filters"
      subtitle={`${resultCount} ${resultCount === 1 ? 'product' : 'products'} match`}
      onClose={onClose}
      heightClass="h-[82dvh]"
      headerIcon={
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
          <SlidersHorizontal className="h-5 w-5" strokeWidth={2} />
        </span>
      }
    >
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-4 pt-1">
        <Section title="Brand" hint={`${filters.brands.length} selected`}>
          <div className="flex flex-wrap gap-2">
            {BRANDS.map((brand) => (
              <Chip
                key={brand}
                label={brand}
                active={filters.brands.includes(brand)}
                onClick={() => onChange({ brands: toggleIn(filters.brands, brand) })}
              />
            ))}
          </div>
        </Section>

        <Section title="Price Range" hint={`₹${filters.minPrice} – ₹${filters.maxPrice}`}>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)] px-4 py-3">
            <div className="flex items-center justify-between text-[12px] font-semibold tabular-nums text-[var(--color-text-secondary)]">
              <span>₹{BUDGET_MIN_RUPEES}</span>
              <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-white)] px-3 py-0.5 text-[var(--color-emerald)]">
                ₹{filters.minPrice} – ₹{filters.maxPrice}
              </span>
              <span>₹{BUDGET_MAX_RUPEES}</span>
            </div>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Minimum
                  <span className="tabular-nums text-[var(--color-emerald)]">₹{filters.minPrice}</span>
                </span>
                <input
                  type="range"
                  aria-label="Minimum price"
                  min={BUDGET_MIN_RUPEES}
                  max={BUDGET_MAX_RUPEES - MIN_PRICE_GAP}
                  step="10"
                  value={filters.minPrice}
                  onChange={(event) => onChange({ minPrice: clampMin(event.target.value) })}
                  className="range-emerald mt-2"
                />
              </label>
              <label className="block">
                <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Maximum
                  <span className="tabular-nums text-[var(--color-emerald)]">₹{filters.maxPrice}</span>
                </span>
                <input
                  type="range"
                  aria-label="Maximum price"
                  min={BUDGET_MIN_RUPEES + MIN_PRICE_GAP}
                  max={BUDGET_MAX_RUPEES}
                  step="10"
                  value={filters.maxPrice}
                  onChange={(event) => onChange({ maxPrice: clampMax(event.target.value) })}
                  className="range-emerald mt-2"
                />
              </label>
            </div>
          </div>
        </Section>

        <Section title="Weight / Size" hint={`${filters.sizes.length} selected`}>
          <div className="flex flex-wrap gap-2">
            {SIZE_BUCKETS.map((bucket) => (
              <Chip
                key={bucket.id}
                label={bucket.label}
                active={filters.sizes.includes(bucket.id)}
                onClick={() => onChange({ sizes: toggleIn(filters.sizes, bucket.id) })}
              />
            ))}
          </div>
        </Section>

        <Section title="Discounts" hint={`${filters.discounts.length} selected`}>
          <div className="flex flex-wrap gap-2">
            {DISCOUNT_OPTIONS.map((option) => (
              <Chip
                key={option.id}
                label={option.label}
                active={filters.discounts.includes(option.id)}
                onClick={() => onChange({ discounts: toggleIn(filters.discounts, option.id) })}
              />
            ))}
          </div>
        </Section>
      </div>

      <div className="flex items-center gap-2.5 border-t border-[var(--color-border)] bg-[var(--color-white)] px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3">
        <button
          type="button"
          onClick={onReset}
          className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)] px-4 text-[14px] font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-warm-oat)] active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
        <button
          type="button"
          onClick={onClose}
          className="btn-emerald flex h-12 min-w-0 flex-1 items-center justify-center gap-2 px-5 text-[15px] font-semibold active:scale-[0.98]"
        >
          Show {resultCount} {resultCount === 1 ? 'product' : 'products'}
        </button>
      </div>
    </Sheet>
  )
}

export { DEFAULT_FILTERS }
