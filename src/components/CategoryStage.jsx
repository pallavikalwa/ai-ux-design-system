import { useMemo, useState } from 'react'
import { ArrowLeft, Heart, SlidersHorizontal, Sparkles } from 'lucide-react'
import { AISLES, ITEMS } from '../data/items'
import { AISLE_ICONS } from '../data/categoryMeta'
import { DEFAULT_FILTERS, applyFilters, countActiveFilters } from '../data/filters'
import ProductCard from './ProductCard'
import FilterSortBar from './FilterSortBar'
import FilterDrawer from './FilterDrawer'

export default function CategoryStage({
  drawerOpen, openDrawer,
  initialAisle = 'All',
  bag,
  favs,
  count = 0,
  onInc,
  onDec,
  onAdd,
  onToggleFav,
  onOpenWishlist,
  onOpenProduct,
  onBack,
  wishlistCount = 0,
}) {
  const [selected, setSelected] = useState(initialAisle)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  const patchFilters = (patch) => setFilters((prev) => ({ ...prev, ...patch }))
  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  const items = useMemo(() => {
    const base = selected === 'All' ? ITEMS : ITEMS.filter((item) => item.aisle === selected)
    return applyFilters(base, filters)
  }, [selected, filters])

  const counts = useMemo(() => {
    const map = { All: ITEMS.length }
    AISLES.forEach((aisle) => {
      if (aisle !== 'All') map[aisle] = ITEMS.filter((item) => item.aisle === aisle).length
    })
    return map
  }, [])

  const filtersActive = countActiveFilters(filters) > 0 || filters.sort !== 'popular'

  const clearAll = () => {
    setFilters(DEFAULT_FILTERS)
    setSelected('All')
  }

  return (
    <div className="min-h-full w-full">
      <header className="glass-header sticky top-0 z-30 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="glass-pill flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <ArrowLeft />
            </button>
            <div>
              <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                Explore aisles
              </p>
              <h1 className="font-[var(--font-manrope)] text-[1.375rem] font-bold leading-tight text-[var(--color-text-primary)]">
                Categories
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
            className="glass-pill relative flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] transition active:scale-95"
          >
            <Heart
              className={`h-5 w-5 ${
                wishlistCount
                  ? 'fill-[var(--color-error)] text-[var(--color-error)]'
                  : 'text-[var(--color-text-primary)]'
              }`}
              strokeWidth={2}
            />
            {wishlistCount > 0 && (
              <span
                key={wishlistCount}
                className="animate-pop absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-error)] px-1 text-[10px] font-bold tabular-nums text-[var(--color-white)] ring-2 ring-[var(--color-white)]"
              >
                {wishlistCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className={`mx-auto max-w-[1280px] px-4 pt-4 lg:px-8 ${count > 0 ? 'pb-[140px] lg:pb-16' : 'pb-24 lg:pb-12'}`}>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {AISLES.map((aisle) => {
            const Icon = AISLE_ICONS[aisle]
            const active = selected === aisle
            const countInAisle = counts[aisle] || 0
            return (
              <button
                key={aisle}
                type="button"
                onClick={() => setSelected(aisle)}
                aria-pressed={active}
                className={`flex min-h-[60px] items-center gap-1 rounded-2xl border px-2 py-3 text-left min-[360px]:gap-2.5 min-[360px]:px-3 transition active:scale-[0.98] ${
                  active
                    ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
                    : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-primary)] hover:border-[var(--color-emerald)]/40'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-white/20 text-[var(--color-white)]'
                      : 'bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="block [overflow-wrap:anywhere] text-sm font-bold leading-tight">
                    {aisle === 'All' ? 'All items' : aisle}
                  </span>
                  <span
                    className={`mt-0.5 block text-[0.6875rem] font-medium tabular-nums ${
                      active ? 'text-white' : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {countInAisle} {countInAisle === 1 ? 'item' : 'items'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <FilterSortBar
          filters={filters}
          onChange={patchFilters}
          onOpenFilters={openDrawer}
        />

        <section className="mt-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
                Filtered picks
              </p>
              <h2 className="font-[var(--font-manrope)] text-xl font-bold text-[var(--color-text-primary)]">
                {selected === 'All' ? 'All products' : selected}
              </h2>
            </div>
            <span className="text-xs font-semibold tabular-nums text-[var(--color-text-secondary)]">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="bento-card mt-4 px-6 py-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
                <SlidersHorizontal className="h-6 w-6" />
              </span>
              <h3 className="mt-3 font-[var(--font-manrope)] text-lg font-bold text-[var(--color-text-primary)]">
                No items match these filters
              </h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Clear the filters to browse products in {selected === 'All' ? 'every aisle' : selected}.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="btn-emerald mt-4 inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold"
              >
                <Sparkles className="h-4 w-4" />
                Show all items
              </button>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((item, i) => (
                <ProductCard
                  key={`${selected}-${filters.sort}-${item.id}`}
                  item={item}
                  qty={bag[item.id] || 0}
                  favorite={!!favs[item.id]}
                  onToggleFav={onToggleFav}
                  onAdd={onAdd}
                  onInc={onInc}
                  onDec={onDec}
                  onOpen={onOpenProduct}
                  layout="grid"
                  index={i}
                />
              ))}
            </div>
          )}
        </section>

        {filtersActive && (
          <button
            type="button"
            onClick={resetFilters}
            className="bento-card mt-5 flex h-11 w-full items-center justify-center text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-emerald)] sm:w-auto sm:px-5"
          >
            Reset sort and filters
          </button>
        )}

        <p className="mt-8 text-center text-xs text-[var(--color-text-secondary)]">
          QuickAI · Demo catalog with simulated fulfillment
        </p>
      </div>

      {drawerOpen && (
        <FilterDrawer
          filters={filters}
          onChange={patchFilters}
          onReset={resetFilters}
          resultCount={items.length}
          onClose={onBack}
        />
      )}
    </div>
  )
}
