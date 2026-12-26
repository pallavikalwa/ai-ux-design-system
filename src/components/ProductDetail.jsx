import { ChevronDown, Heart, Search, Share2 } from 'lucide-react'
import ProductImage from './ProductImage'
import { ITEMS, formatINR } from '../data/items'

export default function ProductDetail({
  item, qty, favorite, count, onBack, onToggleFav, onAddToCart, onDec,
  onOpenProduct, onViewCart, onSearch, onToast,
}) {
  const related = ITEMS.filter(p => p.id !== item.id && p.aisle === item.aisle && p.stock)
  const cheaper = related.find(p => p.price < item.price)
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
    <div className="relative grid place-items-center bg-white px-8 pb-10 pt-20">
      <div className="absolute inset-x-4 top-4 flex gap-2">
        <button className={icon + ' mr-auto'} aria-label="Close product" onClick={onBack}><ChevronDown /></button>
        <button className={icon} aria-label="Wishlist" aria-pressed={favorite} onClick={() => onToggleFav(item.id)}>
          <Heart fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <button className={icon} aria-label="Search" onClick={onSearch}><Search /></button>
        <button className={icon} aria-label="Share" onClick={share}><Share2 /></button>
      </div>
      <ProductImage key={item.id} src={item.image} alt={item.name} emoji={item.emoji} className="h-[min(32dvh,320px)] w-full" />
    </div>
    <section className="space-y-4 px-4 py-5">
      <div className="flex flex-wrap gap-2 text-sm">
        {[item.brand, item.aisle, item.unit].map(value => <span key={value} className="bento-card px-3 py-2">{value}</span>)}
      </div>
      <h1 className="text-3xl font-bold">{item.name}</h1>
      <p className="tabular-nums">{formatINR(item.price)} · {item.unit} · {item.stock ? item.stock + ' available' : 'Out of stock'}</p>
      <details className="bento-card px-4">
        <summary className="cursor-pointer py-3 font-semibold">View Details</summary>
        <h2 className="font-bold">Highlights</h2>
        <p>{item.brand} · {item.unit} · {item.aisle}</p>
        <h2 className="mt-3 font-bold">Product information</h2>
        <p className="pb-4">Catalogue ID {item.id} · MRP {formatINR(item.mrp)}</p>
      </details>
      <div className="rounded-2xl bg-[var(--color-ai-lavender)] p-4">
        <h2 className="font-semibold text-[var(--color-ai-indigo)]">QuickAI insights</h2>
        <p className="text-sm">{cheaper ? cheaper.name + ' costs ' + formatINR(item.price - cheaper.price) + ' less per pack. Compare sizes before choosing.' : 'Current pack price: ' + formatINR(item.price) + ' for ' + item.unit + '.'}</p>
      </div>
      <h2 className="text-xl font-bold">Similar products</h2>
      <p>Alternatives in {item.aisle}</p>
      {related.map(p => <div key={p.id} className="flex items-center justify-between gap-2">
        <button className="flex items-center gap-3 text-left" onClick={() => onOpenProduct(p)}>
          <ProductImage src={p.image} alt="" className="size-16" />
          <span>{p.name}<br />{p.unit} · {formatINR(p.price)}</span>
        </button>
        <button className="min-h-11 min-w-11 font-bold" aria-label={'Add ' + p.name} onClick={() => onAddToCart(p.id)}>Add</button>
      </div>)}
    </section>
    <footer className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 flex flex-wrap items-center justify-center gap-3 border-t bg-white p-3 font-bold tabular-nums lg:bottom-0 lg:left-[236px]">
      {formatINR(item.price)}
      {qty ? <div className="flex items-center gap-2">
        <button className="size-11" aria-label="Decrease quantity" onClick={() => onDec(item.id)}>−</button>{qty}
        <button className="size-11" aria-label="Increase quantity" disabled={qty >= item.stock} onClick={() => onAddToCart(item.id)}>+</button>
      </div> : <button className="btn-emerald min-h-12 px-4" disabled={!item.stock} onClick={() => onAddToCart(item.id)}>Add to Cart</button>}
      {count > 0 && <button className="min-h-11" onClick={onViewCart}>View Cart ({count})</button>}
    </footer>
  </article>
}
