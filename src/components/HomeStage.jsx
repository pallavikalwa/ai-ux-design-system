import { estimate } from '../lib/delivery'
import { useMemo, useState } from 'react'
import { ArrowLeft, ChevronDown, Heart, MapPin, Search, SlidersHorizontal, ListChecks, Wallet } from 'lucide-react'
import VoiceSearch from './VoiceSearch'
import { AISLES, ITEMS, complements, findAlternatives } from '../data/items'
import { AISLE_ICONS } from '../data/categoryMeta'
import { DEFAULT_FILTERS, applyFilters, countActiveFilters } from '../data/filters'
import ProductCard from './ProductCard'
import UserAvatar from './UserAvatar'
import FilterSortBar from './FilterSortBar'
import FilterDrawer from './FilterDrawer'

function typoSuggestion(query) {
  const q = query.trim().toLowerCase()
  if (!/^[a-z]{4,24}$/.test(q)) return
  const words = new Set(ITEMS.flatMap(item => item.name.split(' ')))
  const matches = [...words].filter(word => {
    const candidate = word.toLowerCase()
    if (candidate.length !== q.length) return false
    const i = [...q].findIndex((letter, index) => candidate[index] !== letter)
    return i >= 0 && i + 1 < q.length && q[i] === candidate[i + 1] && q[i + 1] === candidate[i] &&
      q.slice(i + 2) === candidate.slice(i + 2)
  })
  if (matches.length === 1) return matches[0]
}

function Rail({ eyebrow, title, items, bag, favs, onToggleFav, onAdd, onInc, onDec, onOpenProduct }) {
  return (
    <section className="mt-6">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[var(--color-emerald)]">
            {eyebrow}
          </p>
          <h2 className="font-[var(--font-manrope)] text-xl font-bold leading-tight tracking-tight text-[var(--color-text-primary)]">
            {title}
          </h2>
        </div>
        <span className="text-xs font-semibold tabular-nums text-[var(--color-text-secondary)]">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>
      <div className="catalogue-grid no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 xl:grid-cols-5 lg:overflow-visible">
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
            onOpen={onOpenProduct}
            layout="rail"
            index={i}
          />
        ))}
      </div>
    </section>
  )
}

export default function HomeStage({
  drawerOpen, openDrawer,
  bag,
  favs,
  count = 0,
  onInc,
  onDec,
  onAdd,
  onToggleFav,
  query, setQuery,
  onOpenAi, onBudgetMission,
  onProfile,
  onOpenWishlist,
  onOpenProduct,
  wishlistCount = 0,
  search, onBrowse, onSearch, onBack, orders, recent, addresses, onAddress,

}) {
  const address = addresses.find(a => a.isDefault) || addresses[0]
  const openResult = item => { remember(); onOpenProduct(item) }
  const [history, setHistory] = useState([])
  const remember = () => {
    const term = query.trim()
    if (term) setHistory(prev => [term, ...prev.filter(s => s !== term)].slice(0, 6))
  }
  const railProps = { bag, favs, onToggleFav, onAdd, onInc, onDec, onOpenProduct }
  const [aisle, setAisle] = useState('All')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  const patchFilters = (patch) => setFilters((prev) => ({ ...prev, ...patch }))
  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = ITEMS.filter((item) => {
      const inQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.aisle.toLowerCase() === q
      return inQuery
    })
    return base
  }, [query])
  const scope = useMemo(() => aisle === 'All' ? matches : matches.filter(item => item.aisle === aisle), [matches, aisle])
  const aisles = search ? AISLES.filter(name => name === 'All' || matches.some(item => item.aisle === name)) : AISLES
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const results = applyFilters(scope, filters)
    if (!q || filters.sort !== 'popular') return results
    const rank = item => {
      const name = item.name.toLowerCase()
      if (name === q) return 0
      if (name.split(' ').includes(q)) return 1
      return name.includes(q) ? 2 : 3
    }
    return results.sort((a, b) => rank(a) - rank(b))
  }, [query, scope, filters])
  const correction = !filtered.length && search && !ITEMS.some(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
    ? typoSuggestion(query) : null

  const discovery = useMemo(() => {
    const seen = new Set()
    function take(items, limit = 5) {
      const chosen = []
      for (const item of items) {
        if (!item || seen.has(item.id)) continue
        seen.add(item.id)
        chosen.push(item)
        if (chosen.length === limit) break
      }
      return chosen
    }
    const bought = orders.flatMap(order => order.items.map(line => ITEMS.find(p => p.id === line.productId)))
    return [
      ['From your orders', 'Buy again', take(bought.filter(item => item?.stock))],
      ['This visit', 'Recently viewed', take(recent)],
      ['Fresh Picks', 'Featured essentials', take(filtered.filter(item => item.aisle === 'Fresh' && item.foryou))],
      ['Across the store', 'Popular picks (demo)', take(filtered.filter(item => item.bestseller))],
      ['Below MRP', 'Offers', take(filtered.filter(item => item.stock && item.mrp > item.price))],
    ].filter(([, , items]) => items.length)
  }, [filtered, orders, recent])
  const first = search && query.trim() && filtered.length === 1 ? filtered[0] : null
  const together = first ? complements(first.id).filter(p => !bag[p.id]) : []
  const similar = first ? findAlternatives(first.id) : []

  const scopeActive = query.trim() !== '' || aisle !== 'All'
  const activeCount = countActiveFilters(filters)
  const filtersActive = scopeActive || activeCount > 0 || filters.sort !== 'popular'

  const changeQuery = value => {
    setQuery(value)
    setAisle('All')
    resetFilters()
  }

  const clearFilters = () => {
    changeQuery('')
    if (search) document.querySelector('[data-search] input')?.focus()
  }

  return (
    <div className="min-h-full w-full">
      <header className="glass-header sticky top-0 z-30 px-4 pt-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {onBack && <button aria-label="Back" className="grid size-11 shrink-0 place-items-center" onClick={onBack}><ArrowLeft /></button>}
            <div className="min-w-0">
              <h1 className="font-[var(--font-manrope)] text-xl font-extrabold leading-tight tracking-tight text-[var(--color-deep-forest)] sm:text-2xl">
                {search ? 'Search' : 'QuickAI Market'}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
              className="glass-pill relative flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] transition hover:bg-[var(--color-warm-ivory)] active:scale-95"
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
            <button
              type="button"
              onClick={onProfile}
              aria-label="Open profile"
              className="flex h-11 w-11 items-center justify-center rounded-full ring-2 ring-[var(--color-border)] transition active:scale-95"
            >
              <UserAvatar className="h-10 w-10" />
            </button>
          </div>
        </div>
        {!search && address && <label className="relative flex min-h-11 items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
          <MapPin size={16} className="shrink-0 text-[var(--color-emerald)]" />
          <span className="[overflow-wrap:anywhere]">{address.label} · {address.line1}, {address.city}</span>
          <ChevronDown size={16} className="shrink-0" />
          <select aria-label="Delivery address" className="absolute inset-0 size-full cursor-pointer opacity-0"
            value={address.id} onChange={e => onAddress(e.target.value)}>
            {addresses.map(a => <option key={a.id} value={a.id}>{a.label} · {a.line1}, {a.city}</option>)}
          </select>
        </label>}
      </header>

      <div className={`mx-auto max-w-[1280px] px-4 pt-4 lg:px-8 ${count > 0 ? 'pb-[140px] lg:pb-16' : 'pb-24 lg:pb-12'}`}>
        {!search && <p className="mb-3 text-sm font-semibold text-[var(--color-deep-forest)] tabular-nums">{estimate}</p>}
        {/* Search & Ask QuickAI row */}
        <div className="flex items-center gap-2.5">
          <div className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[var(--color-text-secondary)] bg-[var(--color-white)] px-3.5 shadow-sm">
            <Search className="h-5 w-5 shrink-0 text-[var(--color-text-secondary)]" strokeWidth={2} />
            <input
              onFocus={search ? undefined : onSearch}
              onKeyDown={e => { if (e.key === 'Enter') remember() }}
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              placeholder="Search items"
              aria-label="Search products"
              type="search"
              className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]"
            />
            <VoiceSearch onSearch={term => { changeQuery(term); onSearch() }} />
          </div>
          <button
            type="button"
            onClick={onOpenAi}
            aria-label="Ask QuickAI"
            className="btn-ai flex h-12 shrink-0 items-center justify-center gap-2 px-4 text-sm font-semibold active:scale-95"
          >
            <ListChecks className="h-5 w-5" strokeWidth={2} />
            <span className="hidden sm:inline">Ask QuickAI</span>
          </button>
        </div>

        <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Mic for voice search · Speech may use browser services.</p>
        {!search && <button type="button" onClick={onBudgetMission}
          className="mt-4 flex w-full items-center gap-3 rounded-xl bg-[var(--color-deep-forest)] px-4 py-3 text-left text-[var(--color-white)]">
          <Wallet className="shrink-0" />
          <span className="flex-1"><strong className="block">Shop on a budget</strong>
            <span className="text-sm">Set a limit and check the total with delivery.</span></span>
          <ArrowLeft className="shrink-0 rotate-180" />
        </button>}
        {search && history.length > 0 && <section className="mt-4">
          <h2 className="font-bold">Recent searches</h2>
          {history.map(term => <button key={term} className="my-1 mr-2 min-h-11 max-w-full rounded-full border px-4 [overflow-wrap:anywhere]" onClick={() => changeQuery(term)}>{term}</button>)}
          <button className="min-h-11 underline" onClick={() => setHistory([])}>Clear history</button>
        </section>}
        {search && !query.trim() && <section className="mt-4">
          <h2 className="font-bold">Suggested searches</h2>
          {['Milk', 'Rice', 'Bread'].map(term => <button className="mt-2 mr-2 min-h-11 rounded-full bg-[var(--color-fresh-mint)] px-4 text-sm font-semibold text-[var(--color-deep-forest)]" key={term} onClick={() => changeQuery(term)}>{term}</button>)}
        </section>}
        {(!search || query.trim()) && <>
        {aisles.length > 2 && <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto p-1 -mx-1">
          {aisles.map((name) => {
            const Icon = AISLE_ICONS[name]
            const active = name === aisle
            return (
              <button
                key={name}
                type="button"
                onClick={() => { setAisle(name); resetFilters() }}
                aria-pressed={active}
                className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition active:scale-95 ${
                  active
                    ? 'border-[var(--color-emerald)] bg-[var(--color-emerald)] text-[var(--color-white)]'
                    : 'border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-primary)] hover:border-[var(--color-emerald)]/40'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2} />
                {name}{search && ' (' + (name === 'All' ? matches.length : matches.filter(item => item.aisle === name).length) + ')'}
              </button>
            )
          })}
        </div>}

        <FilterSortBar
          filters={filters}
          onChange={patchFilters}
          onOpenFilters={openDrawer}
        />

        {filtered.length === 0 ? (
          <div className="bento-card mt-6 px-6 py-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
              <SlidersHorizontal className="h-6 w-6" />
            </span>
            <h2 className="mt-3 font-[var(--font-manrope)] text-lg font-bold text-[var(--color-text-primary)]">
              {query.trim() ? `No matches for “${query.trim()}”` : 'No items match these filters'}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {correction && <button className="block mx-auto min-h-11 font-semibold text-[var(--color-emerald)] underline"
                onClick={() => changeQuery(correction)}>Did you mean {correction}?</button>}
              Try another keyword or clear active filters to browse the full catalogue.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn-emerald mt-4 inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold"
            >
              {search ? 'Clear search and filters' : 'Show all items'}
            </button>
          </div>
        ) : filtersActive ? (
          <section className="mt-6 [overflow-wrap:anywhere]">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="font-[var(--font-manrope)] text-xl font-bold text-[var(--color-text-primary)]">
                  {query.trim() ? `Matches for “${query.trim()}”` : aisle}
                </h2>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[var(--color-text-secondary)]">
                {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className={filtered.length <= 2 ? "mt-3 grid max-w-4xl gap-3 lg:grid-cols-[repeat(auto-fit,minmax(340px,1fr))]" : "catalogue-grid mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"}>
              {filtered.map((item, i) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  qty={bag[item.id] || 0}
                  favorite={!!favs[item.id]}
                  onToggleFav={onToggleFav}
                  onAdd={onAdd}
                  onInc={onInc}
                  onDec={onDec}
                  onOpen={openResult}
                  layout={filtered.length <= 2 ? "row" : "grid"}
                  index={i}
                />
              ))}
            </div>
          </section>
        ) : (
          <>
            {discovery.map(([eyebrow, title, items]) =>
              <Rail key={title} {...railProps} eyebrow={eyebrow} title={title} items={items} />)}
          </>
        )}
        {first && !first.stock && !similar.length && <div className="bento-card mt-4 p-4">
          <p>{first.name} is unavailable. No equivalent is in stock.</p>
          <button className="min-h-11 font-semibold text-[var(--color-emerald)]" onClick={() => onBrowse(first.aisle)}>Browse {first.aisle}</button>
        </div>}
        {search && first && similar.length > 0 && <Rail {...railProps} eyebrow={first.name} title="Equivalent alternatives" items={similar} />}
        {search && together.length > 0 && <aside className="secondary-products"><Rail {...railProps} eyebrow={first.name} title="Pairs well with" items={together} /></aside>}
        {(activeCount > 0 || filters.sort !== 'popular') && (
          <button
            type="button"
            onClick={resetFilters}
            className="bento-card mt-5 flex h-11 w-full items-center justify-center text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-emerald)] sm:w-auto sm:px-5"
          >
            Clear filters · {filtered.length} of {scope.length} items
          </button>
        )}

        </>}
        <p className="mt-8 text-center text-xs text-[var(--color-text-secondary)]">
          QuickAI · Demo catalog with simulated fulfillment and local browser persistence
        </p>
      </div>

      {drawerOpen && (
        <FilterDrawer scope={scope}
          filters={filters}
          onChange={patchFilters}
          onReset={resetFilters}
          resultCount={filtered.length}
          onClose={onBack}
        />
      )}
    </div>
  )
}
