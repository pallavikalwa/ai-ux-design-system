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

function Section({ title, hint, children }) {
  return (
    <section className="mt-4 first:mt-0">
      <div className="flex items-baseline justify-between">
        <h4 className="text-[11.5px] font-extrabold tracking-tight text-neutral-900">{title}</h4>
        {hint && <span className="text-[10px] font-semibold text-neutral-400">{hint}</span>}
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
          ? 'bg-accent text-white shadow-[0_10px_18px_-10px_rgba(91,77,245,0.95)]'
          : 'bg-[#F7F5F2] text-neutral-600 ring-1 ring-black/[0.05] hover:text-neutral-900'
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

  const clampMin = (value) => Math.min(Math.max(BUDGET_MIN, Number(value) || BUDGET_MIN), filters.maxPrice)
  const clampMax = (value) => Math.max(Math.min(BUDGET_MAX, Number(value) || BUDGET_MAX), filters.minPrice)

  return (
    <Sheet
      title="Filters"
      subtitle={`${resultCount} ${resultCount === 1 ? 'product' : 'products'} match`}
      onClose={onClose}
      heightClass="h-[84%]"
      headerIcon={
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-accent ring-1 ring-accent/20">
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
          <div className="rounded-[1.2rem] bg-[#F7F5F2] px-3.5 py-3 ring-1 ring-black/[0.04]">
            <div className="flex items-center justify-between text-[10.5px] font-bold text-neutral-500">
              <span>₹{BUDGET_MIN}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-accent ring-1 ring-accent/15">
                ₹{filters.minPrice} – ₹{filters.maxPrice}
              </span>
              <span>₹{BUDGET_MAX}</span>
            </div>
            <div className="mt-2.5 space-y-2">
              <label className="block">
                <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-neutral-400">Minimum</span>
                <input
                  type="range"
                  aria-label="Minimum price"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step="10"
                  value={filters.minPrice}
                  onChange={(event) => onChange({ minPrice: clampMin(event.target.value) })}
                  className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-[#5B4DF5]"
                />
              </label>
              <label className="block">
                <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-neutral-400">Maximum</span>
                <input
                  type="range"
                  aria-label="Maximum price"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step="10"
                  value={filters.maxPrice}
                  onChange={(event) => onChange({ maxPrice: clampMax(event.target.value) })}
                  className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-[#5B4DF5]"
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

        <p className="mt-4 text-center text-[10px] font-medium text-neutral-400">
          Your grid updates as you tap. Close this panel to see the results.
        </p>
      </div>

      <div className="flex items-center gap-2.5 border-t border-black/[0.04] bg-white px-5 pb-5 pt-3">
        <button
          type="button"
          onClick={onReset}
          className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#F7F5F2] px-4 text-[12px] font-bold text-neutral-600 ring-1 ring-black/5 transition hover:text-neutral-900 active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-5 text-[13px] font-bold text-white shadow-[0_18px_32px_-14px_rgba(91,77,245,0.95)] transition active:scale-[0.98]"
        >
          Show {resultCount} {resultCount === 1 ? 'product' : 'products'}
        </button>
      </div>
    </Sheet>
  )
}

export { DEFAULT_FILTERS }
