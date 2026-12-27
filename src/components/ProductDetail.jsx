import { estimate } from '../lib/delivery'
import { ChevronDown, Heart, Search, Share2 } from 'lucide-react'
import ProductImage from './ProductImage'
import { complements, findAlternatives, unitPrice, formatINR } from '../data/items'

function specification(unit) {
  if (unit.endsWith(' W')) return 'Power'
  if (unit.endsWith(' m')) return 'Length'
  if (unit.endsWith(' ml')) return 'Volume'
  if (unit.endsWith('g')) return 'Weight'
  return 'Quantity'
}

export default function ProductDetail({
  item, qty, favorite, count, onBack, onToggleFav, onAddToCart, onDec,
  onBrowse, onOpenProduct, onViewCart, onSearch, onToast,
}) {
  const alternatives = findAlternatives(item.id)
  const pairs = complements(item.id)
  const price = unitPrice(item)
  function comparison(candidate) {
    const other = unitPrice(candidate)
    if (!price || !other || price.unit !== other.unit) return null
    return <span className="block tabular-nums">{formatINR(other.amount)} per {other.unit}</span>
  }
  const share = async () => {
    const url = new URL('?item=' + encodeURIComponent(item.id), location.href).href
    try {
      if (navigator.share) await navigator.share({ title: item.name, url })
      else {
        await navigator.clipboard.writeText(url)
        onToast('Product link copied')
      }
    } catch (error) {
      if (error.name !== 'AbortError') window.prompt('Copy product link', url)
    }
  }
  const icon = 'grid size-11 place-items-center rounded-full bg-white shadow-sm'
  return <article className="mx-auto max-w-3xl pb-48">
    <div className="relative grid place-items-center bg-white px-4 pb-4 pt-16">
      <div className="absolute inset-x-4 top-4 flex gap-2">
        <button className={icon + ' mr-auto'} aria-label="Close product" onClick={onBack}><ChevronDown /></button>
        <button className={icon} aria-label="Wishlist" aria-pressed={favorite} onClick={() => onToggleFav(item.id)}>
          <Heart fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <button className={icon} aria-label="Search" onClick={onSearch}><Search /></button>
        <button className={icon} aria-label="Share" onClick={share}><Share2 /></button>
      </div>
      <ProductImage key={item.id} src={item.image} alt={item.name} emoji={item.emoji} className="w-full max-w-[min(32dvh,320px)] aspect-square" />
    </div>
    <section className="space-y-3 px-4 py-4">
      <p className="text-sm font-semibold text-[var(--color-text-secondary)]">{item.brand} · {item.aisle}</p>
      <h1 className="text-3xl font-bold">{item.name}</h1>
      <section className="space-y-1 tabular-nums">
        <h2 className="font-semibold">Price &amp; availability</h2>
        <p className="flex flex-wrap items-baseline gap-2">
          <strong className="text-2xl">{formatINR(item.price)}</strong> for {item.unit}
        </p>
        {price && <p className="text-sm">{formatINR(price.amount)} per {price.unit}</p>}
        {item.stock ? <p className="font-semibold text-[var(--color-deep-forest)]">{item.stock} in stock &middot; {estimate}</p> :
          <>
            <p className="font-bold">Out of stock</p>
            {!alternatives.length && <p>No equivalent in stock</p>}
            <button className="min-h-11 font-semibold underline" onClick={() => onBrowse(item.aisle)}>Browse {item.aisle}</button>
          </>}
      </section>
      <details className="border-y border-[var(--color-border)] pb-1">
        <summary className="cursor-pointer py-3 font-semibold">View Details</summary>
        <h2 className="mt-3 font-bold">Demo product attributes</h2>
        <dl className="grid grid-cols-2 gap-2 py-3 text-sm tabular-nums">
          <dt>Brand</dt><dd>{item.brand}</dd>
          <dt>{specification(item.unit)}</dt><dd>{item.unit}</dd>
          <dt>Category</dt><dd>{item.aisle}</dd>
          <dt>MRP</dt><dd>{formatINR(item.mrp)}</dd>
        </dl>
      </details>
      {[['Equivalent alternatives', alternatives], ['Pairs well with', pairs]].map(([title, products]) =>
        products.length > 0 && <section key={title} className="space-y-3">
          <h2 className="text-xl font-bold">{title}</h2>
          {products.map(p => <div key={p.id} className="flex items-center justify-between gap-2">
            <button className="flex items-center gap-3 text-left" onClick={() => onOpenProduct(p)}>
              <ProductImage src={p.image} alt="" className="size-16 shrink-0" />
              <span>{p.name}<br />{p.unit} · {formatINR(p.price)}
                {products === alternatives && comparison(p)}</span>
            </button>
            <button className="min-h-11 min-w-11 font-bold" aria-label={'Add ' + p.name} onClick={() => onAddToCart(p.id)}>Add</button>
          </div>)}
        </section>)}
    </section>
    <footer className="fixed inset-x-0 bottom-[calc(var(--nav-height)+8px+env(safe-area-inset-bottom))] z-30 flex flex-wrap items-center justify-center gap-3 border-t border-[var(--color-border)] bg-white p-3 font-bold tabular-nums lg:bottom-0 lg:left-[236px]">
      {formatINR(item.price)}
      {!item.stock ? <button className="btn-emerald min-h-12 px-4" aria-pressed={favorite} onClick={() => onToggleFav(item.id)}>
        {favorite ? 'Saved for later' : 'Save for later'}
      </button> : qty ? <div className="flex items-center gap-2">
        <button className="size-11" aria-label="Decrease quantity" onClick={() => onDec(item.id)}>−</button>{qty}
        <button className="size-11" aria-label="Increase quantity" disabled={qty >= item.stock} onClick={() => onAddToCart(item.id)}>+</button>
      </div> : <button className="btn-emerald min-h-12 px-4" onClick={() => onAddToCart(item.id)}>Add to Cart</button>}
      {count > 0 && <button className="min-h-11" onClick={onViewCart}>View Cart ({count})</button>}
    </footer>
  </article>
}
