import { Leaf, SlidersHorizontal, Tag, Timer, Wallet } from 'lucide-react'
import { SORT_OPTIONS, countActiveFilters } from '../data/filters'

const QUICK_TOGGLES = [
  { key: 'inStock', label: 'In Stock', icon: Timer },
  { key: 'offers', label: 'Offers 10%+', icon: Tag },
  { key: 'under100', label: 'Under ₹100', icon: Wallet },
  { key: 'veg', label: 'Veg Only', icon: Leaf },
]

export default function FilterSortBar({ filters, onChange, onOpenFilters }) {
  const activeCount = countActiveFilters(filters)

  return (
    <div className="mt-3 flex items-center gap-2">
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
        <select aria-label="Sort by" value={filters.sort} onChange={event => onChange({ sort: event.target.value })}
          className="min-h-11 shrink-0 rounded-full border bg-white px-3 text-sm">
          {SORT_OPTIONS.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
        {QUICK_TOGGLES.map(({ key, label, icon: Icon }) => {
          const active = !!filters[key]
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange({ [key]: !active })}
              aria-pressed={active}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition active:scale-95 ${
                active
                  ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
                  : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2} />
              {label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={`Filters${activeCount ? `, ${activeCount} active` : ''}`}
        className={`relative flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition active:scale-95 ${
          activeCount
            ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
            : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-primary)] hover:border-[var(--color-text-secondary)]'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
        <span className="hidden sm:inline">Filter</span>
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-white)] px-1 text-[10px] font-bold tabular-nums text-[var(--color-emerald)]"
          >
            {activeCount}
          </span>
        )}
      </button>
    </div>
  )
}
