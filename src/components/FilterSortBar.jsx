import { useEffect, useRef, useState } from 'react'
import { ArrowUpDown, Check, ChevronDown, Leaf, SlidersHorizontal, Tag, Timer, Wallet } from 'lucide-react'
import { SORT_OPTIONS, countActiveFilters } from '../data/filters'

const QUICK_TOGGLES = [
  { key: 'inStock', label: 'In Stock', icon: Timer },
  { key: 'offers', label: 'Offers 10%+', icon: Tag },
  { key: 'under100', label: 'Under ₹100', icon: Wallet },
  { key: 'veg', label: 'Veg Only', icon: Leaf },
]

export default function FilterSortBar({ filters, onChange, onOpenFilters }) {
  const [sortOpen, setSortOpen] = useState(false)
  const boxRef = useRef(null)
  const activeSort = SORT_OPTIONS.find((o) => o.id === filters.sort) || SORT_OPTIONS[0]
  const activeCount = countActiveFilters(filters)

  useEffect(() => {
    if (!sortOpen) return undefined
    const onDown = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setSortOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setSortOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [sortOpen])

  return (
    <div className="mt-3 flex items-center gap-2">
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
        <div ref={boxRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setSortOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
            aria-label={`Sort by, ${activeSort.label}`}
            className={`flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition active:scale-95 ${
              filters.sort !== 'popular'
                ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
                : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-primary)] hover:border-[var(--color-text-secondary)]'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{activeSort.short}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
          </button>

          {sortOpen && (
            <div
              role="listbox"
              aria-label="Sort options"
              className="animate-rise absolute left-0 top-12 z-40 w-[212px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-white)] p-1.5 shadow-lg"
            >
              {SORT_OPTIONS.map((option) => {
                const active = option.id === filters.sort
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange({ sort: option.id })
                      setSortOpen(false)
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-[13px] font-semibold transition ${
                      active
                        ? 'bg-[var(--color-fresh-mint)] text-[var(--color-deep-forest)]'
                        : 'text-[var(--color-text-primary)] hover:bg-[var(--color-warm-ivory)]'
                    }`}
                  >
                    {option.label}
                    {active && <Check className="h-4 w-4" strokeWidth={2.5} />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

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
