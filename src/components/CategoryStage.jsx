import { useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { AISLES, ITEMS } from '../data/items'
import { AISLE_ICONS, AISLE_TINTS } from '../data/categoryMeta'
import ProductCard from './ProductCard'

export default function CategoryStage({ bag, favs, onInc, onDec, onAdd, onToggleFav }) {
  const [selected, setSelected] = useState('All')

  const items = useMemo(
    () => (selected === 'All' ? ITEMS : ITEMS.filter((item) => item.aisle === selected)),
    [selected],
  )

  const counts = useMemo(() => {
    const map = { All: ITEMS.length }
    AISLES.forEach((aisle) => {
      if (aisle !== 'All') map[aisle] = ITEMS.filter((item) => item.aisle === aisle).length
    })
    return map
  }, [])

  return (
    <div className="relative h-full w-full">
      <div className="no-scrollbar h-[812px] w-[375px] overflow-y-auto bg-canvas">
        <header className="sticky top-0 z-30 border-b border-white/70 bg-white/75 px-4 pb-3 pt-3.5 backdrop-blur-xl">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-accent">Explore aisles</p>
          <h2 className="text-[20px] font-extrabold leading-tight tracking-tight text-neutral-900">Category</h2>
        </header>

        <main className="px-4 pb-32 pt-3.5">
          {/* category grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {AISLES.map((aisle, i) => {
              const Icon = AISLE_ICONS[aisle]
              const active = selected === aisle
              const count = counts[aisle] || 0
              return (
                <button
                  key={aisle}
                  type="button"
                  onClick={() => setSelected(aisle)}
                  aria-pressed={active}
                  className={`animate-rise flex items-center gap-2.5 rounded-[1.3rem] p-3 text-left ring-1 transition-all duration-200 ${
                    active
                      ? 'bg-accent text-white ring-accent shadow-[0_16px_26px_-12px_rgba(91,77,245,0.9)]'
                      : 'bg-white text-neutral-800 ring-black/[0.04] shadow-[0_14px_28px_-20px_rgba(23,24,26,0.45)] hover:-translate-y-0.5'
                  }`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[0.9rem] ${
                      active ? 'bg-white/20 text-white' : AISLE_TINTS[aisle]
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-extrabold leading-tight">
                      {aisle === 'All' ? 'All items' : aisle}
                    </span>
                    <span
                      className={`mt-0.5 block text-[10px] font-semibold ${
                        active ? 'text-white/75' : 'text-neutral-400'
                      }`}
                    >
                      {count === 0 ? 'Coming soon' : `${count} ${count === 1 ? 'product' : 'products'}`}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {/* filterable product list */}
          <section className="mt-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-accent">Filtered picks</p>
                <h3 className="text-[16px] font-extrabold tracking-tight text-neutral-900">
                  {selected === 'All' ? 'All products' : selected}
                </h3>
              </div>
              <span className="text-[10.5px] font-semibold text-neutral-400">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {items.length === 0 ? (
              <div className="mt-3 rounded-[1.7rem] bg-white px-5 py-8 text-center ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
                <span
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-[1.2rem] ${AISLE_TINTS[selected]}`}
                >
                  {(() => {
                    const Icon = AISLE_ICONS[selected]
                    return <Icon className="h-6 w-6" />
                  })()}
                </span>
                <h4 className="mt-3 text-[15px] font-extrabold text-neutral-900">{selected} is coming soon</h4>
                <p className="mt-1 text-[11.5px] font-medium text-neutral-500">
                  There are no products in this aisle yet. Fresh picks are on the way.
                </p>
                <button
                  type="button"
                  onClick={() => setSelected('All')}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-5 text-[12px] font-bold text-white shadow-[0_16px_28px_-14px_rgba(91,77,245,0.95)] transition active:scale-95"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Show all items
                </button>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3">
                {items.map((item, i) => (
                  <ProductCard
                    key={`${selected}-${item.id}`}
                    item={item}
                    qty={bag[item.id] || 0}
                    favorite={!!favs[item.id]}
                    onToggleFav={onToggleFav}
                    onAdd={onAdd}
                    onInc={onInc}
                    onDec={onDec}
                    layout="grid"
                    index={i}
                  />
                ))}
              </div>
            )}
          </section>

          <p className="mt-6 text-center text-[10.5px] font-medium text-neutral-400">
            QuickAI · Fresh groceries in 11 minutes
          </p>
        </main>
      </div>
    </div>
  )
}
