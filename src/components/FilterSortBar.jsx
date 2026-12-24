import { useEffect, useRef, useState } from 'react'
import { ArrowUpDown, Check, ChevronDown, Leaf, SlidersHorizontal, Tag, Timer, Wallet } from 'lucide-react'
import { SORT_OPTIONS, countActiveFilters } from '../data/filters'

const QUICK_TOGGLES = [
  { key: 'inStock', label: 'In Stock', icon: Timer, tone: 'accent' },
  { key: 'offers', label: 'Offers (10%+ Off)', icon: Tag, tone: 'accent' },
  { key: 'under100', label: 'Under ₹100', icon: Wallet, tone: 'accent' },
  { key: 'veg', label: 'Veg Only', icon: Leaf, tone: 'veg' },
]

export default function FilterSortBar({ filters, onChange, onOpenFilters, resultCount }) {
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
      <div className="no-scrollbar -mx-4 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-4 py-0.5">
        {/* sort pill with dropdown */}
        <div ref={boxRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setSortOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
            aria-label={`Sort by, ${activeSort.label}`}
            className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition active:scale-95 ${
              filters.sort !== 'popular'
                ? 'bg-accent text-white shadow-[0_10px_18px_-10px_rgba(16,185,129,0.95)]'
                : 'bg-white text-neutral-700 ring-1 ring-black/[0.06] shadow-[0_10px_20px_-16px_rgba(23,24,26,0.5)]'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>Sort by</span>
            <span className={filters.sort !== 'popular' ? 'text-white/80' : 'text-stone-600'}>·</span>
            <span className="max-w-[86px] truncate">{activeSort.short}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
          </button>

          {sortOpen && (
            <div
              role="listbox"
              aria-label="Sort options"
              className="animate-rise absolute left-0 top-11 z-40 w-[212px] rounded-[1.2rem] bg-white p-1.5 ring-1 ring-black/[0.06] shadow-[0_24px_44px_-18px_rgba(23,24,26,0.45)]"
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
                    className={`flex w-full items-center justify-between gap-2 rounded-[0.9rem] px-3 py-2.5 text-left text-[11.5px] font-bold transition ${
                      active ? 'bg-accent/10 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {option.label}
                    {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* quick toggles */}
        {QUICK_TOGGLES.map(({ key, label, icon: Icon, tone }) => {
          const active = !!filters[key]
          const veg = tone === 'veg'
          const activeClass = veg
            ? 'bg-emerald-500 text-white shadow-[0_10px_18px_-10px_rgba(16,185,129,0.95)]'
            : 'bg-accent text-white shadow-[0_10px_18px_-10px_rgba(16,185,129,0.95)]'
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange({ [key]: !active })}
              aria-pressed={active}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition active:scale-95 ${
                active
                  ? activeClass
                  : 'bg-white text-neutral-600 ring-1 ring-black/[0.06] shadow-[0_10px_20px_-16px_rgba(23,24,26,0.5)] hover:text-neutral-900'
              }`}
            >
              {veg ? (
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] ${
                    active ? 'border-white' : 'border-emerald-500'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-emerald-500'}`} />
                </span>
              ) : (
                <Icon className="h-3.5 w-3.5" />
              )}
              {label}
            </button>
          )
        })}
      </div>

      {/* filter drawer trigger */}
      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={`Filters${activeCount ? `, ${activeCount} active` : ''}`}
        className={`relative flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition active:scale-95 ${
          activeCount
            ? 'bg-accent text-white shadow-[0_10px_18px_-10px_rgba(16,185,129,0.95)]'
            : 'bg-white text-neutral-700 ring-1 ring-black/[0.06] shadow-[0_10px_20px_-16px_rgba(23,24,26,0.5)]'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filter
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[9.5px] font-extrabold text-emerald-700"
          >
            {activeCount}
          </span>
        )}
      </button>
    </div>
  )
}
