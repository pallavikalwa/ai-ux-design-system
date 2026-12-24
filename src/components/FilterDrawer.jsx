import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react'
import Sheet from './Sheet'
import {
  BRANDS,
  BUDGET_MAX,
  BUDGET_MIN,
  DEFAULT_FILTERS,
  DISCOUNT_OPTIONS,
  SIZE_BUCKETS,
} from '../data/filters'

/* keep at least ₹20 between the two price thumbs so they never collide */
const MIN_PRICE_GAP = 20

function Section({ title, hint, children }) {
  return (
    <section className="mt-4 first:mt-0">
      <div className="flex items-baseline justify-between">
        <h4 className="text-[11.5px] font-extrabold tracking-tight text-neutral-900">{title}</h4>
        {hint && <span className="text-[10px] font-semibold text-stone-600">{hint}</span>}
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
      className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition active:scale-95 ${
        active
          ? 'bg-emerald-500 text-white shadow-[0_10px_18px_-10px_rgba(16,185,129,0.95)]'
          : 'border border-stone-200/60 bg-white/70 text-stone-600 hover:text-neutral-900'
      }`}
    >
      {active && <Check className="h-3 w-3" strokeWidth={3} />}
      {label}
    </button>
  )
}

export default function FilterDrawer({ filters, onChange, onReset, resultCount, onClose }) {
  const toggleIn = (list, value) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  const clampMin = (value) => {
    const next = Math.max(BUDGET_MIN, Number(value) || BUDGET_MIN)
    return Math.min(next, filters.maxPrice - MIN_PRICE_GAP)
  }
  const clampMax = (value) => {
    const next = Math.min(BUDGET_MAX, Number(value) || BUDGET_MAX)
    return Math.max(next, filters.minPrice + MIN_PRICE_GAP)
  }

  return (
    <Sheet
      title="Filters"
      subtitle={`${resultCount} ${resultCount === 1 ? 'product' : 'products'} match`}
      onClose={onClose}
      heightClass="h-[84%]"
      headerIcon={
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20">
          <SlidersHorizontal className="h-4 w-4" />
        </span>
      }
    >
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-4 pt-1">
        <Section title="Filter by Brand" hint={`${filters.brands.length} selected`}>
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
          <div className="rounded-2xl border border-stone-200/60 bg-[#F7F5F2] px-3.5 py-3">
            <div className="flex items-center justify-between text-[10.5px] font-bold text-stone-600">
              <span>₹{BUDGET_MIN}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-emerald-700 ring-1 ring-emerald-500/20">
                ₹{filters.minPrice} – ₹{filters.maxPrice}
              </span>
              <span>₹{BUDGET_MAX}</span>
            </div>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-[0.14em] text-stone-600">
                  Minimum
                  <span className="tabular-nums text-emerald-700">₹{filters.minPrice}</span>
                </span>
                <input
                  type="range"
                  aria-label="Minimum price"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX - MIN_PRICE_GAP}
                  step="10"
                  value={filters.minPrice}
                  onChange={(event) => onChange({ minPrice: clampMin(event.target.value) })}
                  className="range-emerald relative z-10 mt-2"
                />
              </label>
              <label className="block">
                <span className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-[0.14em] text-stone-600">
                  Maximum
                  <span className="tabular-nums text-emerald-700">₹{filters.maxPrice}</span>
                </span>
                <input
                  type="range"
                  aria-label="Maximum price"
                  min={BUDGET_MIN + MIN_PRICE_GAP}
                  max={BUDGET_MAX}
                  step="10"
                  value={filters.maxPrice}
                  onChange={(event) => onChange({ maxPrice: clampMax(event.target.value) })}
                  className="range-emerald relative z-20 mt-2"
                />
              </label>
            </div>
            <p className="mt-2 text-[9.5px] font-medium text-stone-600">
              Minimum gap between min and max is ₹{MIN_PRICE_GAP}.
            </p>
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

        <p className="mt-4 text-center text-[10px] font-medium text-stone-600">
          Your grid updates as you tap. Close this panel to see the results.
        </p>
      </div>

      <div className="flex items-center gap-2.5 border-t border-stone-200/60 bg-white/80 px-5 pb-5 pt-3 backdrop-blur-md">
        <button
          type="button"
          onClick={onReset}
          className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#F7F5F2] px-4 text-[12px] font-bold text-stone-600 ring-1 ring-stone-200/60 transition hover:text-neutral-900 active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 text-[13px] font-bold text-white shadow-[0_18px_32px_-14px_rgba(16,185,129,0.95)] transition active:scale-[0.98]"
        >
          Show {resultCount} {resultCount === 1 ? 'product' : 'products'}
        </button>
      </div>
    </Sheet>
  )
}

export { DEFAULT_FILTERS }
