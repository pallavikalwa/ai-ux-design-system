import { useMemo, useState } from 'react'
import { Heart, Mic, Search, SlidersHorizontal, Sparkles, Zap } from 'lucide-react'
import { AISLES, ITEMS } from '../data/items'
import { AISLE_ICONS } from '../data/categoryMeta'
import { DEFAULT_FILTERS, applyFilters, countActiveFilters } from '../data/filters'
import ProductCard from './ProductCard'
import UserAvatar from './UserAvatar'
import FilterSortBar from './FilterSortBar'
import FilterDrawer from './FilterDrawer'

function Rail({ eyebrow, title, items, bag, favs, onToggleFav, onAdd, onInc, onDec }) {
  return (
    <section className="mt-5">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
          <h3 className="text-[16px] font-extrabold tracking-tight text-neutral-900">{title}</h3>
        </div>
        <span className="text-[10.5px] font-semibold text-neutral-400">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-4">
        {items.map((item, i) => (
          <ProductCard
            key={item.id}
            item={item}
            qty={bag[item.id] || 0}
            favorite={!!favs[item.id]}
            onToggleFav={onToggleFav}
            onAdd={onAdd}
            onInc={onInc}
            onDec={onDec}
            layout="rail"
            index={i}
          />
        ))}
      </div>
    </section>
  )
}

export default function HomeStage({
  bag,
  favs,
  onInc,
  onDec,
  onAdd,
  onToggleFav,
  onMic,
  onOpenAi,
  onProfile,
  onOpenWishlist,
  wishlistCount = 0,
}) {
  const [query, setQuery] = useState('')
  const [aisle, setAisle] = useState('All')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const patchFilters = (patch) => setFilters((prev) => ({ ...prev, ...patch }))
  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = ITEMS.filter((item) => {
      const inAisle = aisle === 'All' || item.aisle === aisle
      const inQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.aisle.toLowerCase().includes(q)
      return inAisle && inQuery
    })
    return applyFilters(base, filters)
  }, [query, aisle, filters])

  const bestSellers = filtered.filter((item) => item.bestseller)
  const buyAgain = filtered.filter((item) => item.buyAgain)
  const scopeActive = query.trim() !== '' || aisle !== 'All'
  const activeCount = countActiveFilters(filters)
  const filtersActive = scopeActive || activeCount > 0 || filters.sort !== 'popular'

  const clearFilters = () => {
    setQuery('')
    setAisle('All')
    setFilters(DEFAULT_FILTERS)
  }

  return (
    <div className="relative h-full w-full">
      <div className="no-scrollbar h-[812px] w-[375px] overflow-y-auto overflow-x-hidden bg-canvas">
        {/* sticky frosted header */}
        <header className="sticky top-0 z-30 border-b border-white/70 bg-white/75 px-4 pb-3 pt-3.5 backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold tracking-wide text-neutral-500">delivered in</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[21px] font-extrabold leading-tight tracking-tight text-[#10B981]">
                11 minutes
                <Zap className="h-4 w-4 fill-[#10B981] text-[#10B981]" strokeWidth={1.5} />
              </p>
              <p className="mt-1 flex items-start gap-1 text-[10px] font-semibold leading-snug text-neutral-500">
                <span className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]" />
                <span>
                  <span className="font-extrabold tracking-wide text-neutral-800">HOME</span> - 1122 block,
                  hyderabad, 3rd floor
                </span>
              </p>
            </div>
            <div className="mt-0.5 flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-600 ring-1 ring-black/5 shadow-[0_12px_22px_-14px_rgba(23,24,26,0.5)] transition active:scale-95"
              >
                <Heart
                  className={`h-[18px] w-[18px] ${wishlistCount ? 'fill-rose-500 text-rose-500' : ''}`}
                  strokeWidth={2.2}
                />
                {wishlistCount > 0 && (
                  <span
                    key={wishlistCount}
                    className="animate-pop absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-extrabold text-white ring-2 ring-white"
                  >
                    {wishlistCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onProfile}
                aria-label="Open profile"
                className="rounded-full ring-2 ring-white shadow-[0_12px_22px_-10px_rgba(23,24,26,0.5)] transition active:scale-95"
              >
                <UserAvatar className="h-10 w-10" />
              </button>
            </div>
          </div>
        </header>

        <main className="px-4 pb-32 pt-3.5">
          {/* search row */}
          <div className="flex items-center gap-2">
            <label className="flex h-11 flex-1 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-black/5 shadow-[0_12px_26px_-18px_rgba(23,24,26,0.5)] focus-within:ring-2 focus-within:ring-accent/40">
              <Search className="h-4 w-4 shrink-0 text-neutral-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder='Search "Milk"'
                aria-label="Search products"
                type="search"
                className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] font-semibold text-neutral-800 outline-none placeholder:font-medium placeholder:text-neutral-400"
              />
              <button
                type="button"
                onClick={onMic}
                aria-label="Voice search"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent transition hover:bg-accent/20 active:scale-90"
              >
                <Mic className="h-3.5 w-3.5" />
              </button>
            </label>
            <button
              type="button"
              onClick={onOpenAi}
              aria-label="AI Search"
              title="AI Search"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-white shadow-[0_14px_24px_-10px_rgba(91,77,245,0.95)] transition hover:brightness-110 active:scale-95"
            >
              <Sparkles className="h-[18px] w-[18px] fill-white/25" />
            </button>
          </div>

          {/* horizontal category icons row */}
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
            {AISLES.map((name) => {
              const Icon = AISLE_ICONS[name]
              const active = name === aisle
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setAisle(name)}
                  aria-pressed={active}
                  className="flex w-[56px] shrink-0 flex-col items-center gap-1.5"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-[1.1rem] transition-all duration-200 ${
                      active
                        ? 'bg-accent text-white shadow-[0_12px_22px_-8px_rgba(91,77,245,0.9)]'
                        : 'bg-white text-neutral-500 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)] hover:-translate-y-0.5 hover:text-accent'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
                  </span>
                  <span className={`text-[10px] font-bold ${active ? 'text-accent' : 'text-neutral-500'}`}>
                    {name}
                  </span>
                </button>
              )
            })}
          </div>

          {/* filter and sort bar (search results + feed) */}
          <FilterSortBar
            filters={filters}
            onChange={patchFilters}
            onOpenFilters={() => setDrawerOpen(true)}
            resultCount={filtered.length}
          />

          {filtered.length === 0 ? (
            <div className="mt-6 rounded-[1.7rem] bg-white px-5 py-8 text-center ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1.2rem] bg-accent/10 text-accent">
                <SlidersHorizontal className="h-6 w-6" />
              </span>
              <h3 className="mt-3 text-[15px] font-extrabold text-neutral-900">
                {query.trim() ? `No matches for “${query.trim()}”` : 'No items match these filters'}
              </h3>
              <p className="mt-1 text-[11.5px] font-medium text-neutral-500">
                Try a different spelling, or clear the filters to see all items.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-5 text-[12px] font-bold text-white shadow-[0_16px_28px_-14px_rgba(91,77,245,0.95)] transition active:scale-95"
              >
                Show all items
              </button>
            </div>
          ) : (
            <>
              <Rail
                eyebrow={query.trim() || aisle !== 'All' ? 'SEARCH RESULTS' : 'FRESH PICKS'}
                title={query.trim() || aisle !== 'All' ? 'Showing results' : 'For you'}
                items={filtered}
                bag={bag}
                favs={favs}
                onToggleFav={onToggleFav}
                onAdd={onAdd}
                onInc={onInc}
                onDec={onDec}
              />
              {bestSellers.length > 0 && (
                <Rail
                  eyebrow="TRENDING NOW"
                  title="Best Sellers"
                  items={bestSellers}
                  bag={bag}
                  favs={favs}
                  onToggleFav={onToggleFav}
                  onAdd={onAdd}
                  onInc={onInc}
                  onDec={onDec}
                />
              )}
              {buyAgain.length > 0 && (
                <Rail
                  eyebrow="YOUR FAVOURITES"
                  title="Buy Again"
                  items={buyAgain}
                  bag={bag}
                  favs={favs}
                  onToggleFav={onToggleFav}
                  onAdd={onAdd}
                  onInc={onInc}
                  onDec={onDec}
                />
              )}
            </>
          )}

          {filtersActive && filtered.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-1 flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-white text-[11px] font-bold text-neutral-500 ring-1 ring-black/5 transition hover:text-accent active:scale-[0.98]"
            >
              Clear filters · showing {filtered.length} of {ITEMS.length} items
            </button>
          )}

          <p className="mt-5 text-center text-[10.5px] font-medium text-neutral-400">
            QuickAI · Fresh groceries in 11 minutes
          </p>
        </main>
      </div>

      {drawerOpen && (
        <FilterDrawer
          filters={filters}
          onChange={patchFilters}
          onReset={resetFilters}
          resultCount={filtered.length}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </div>
  )
}
