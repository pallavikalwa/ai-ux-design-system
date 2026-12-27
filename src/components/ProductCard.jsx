import { useId } from 'react'
import { Heart, Minus, Plus, Star } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

export default function ProductCard({
  item,
  qty = 0,
  favorite = false,
  onToggleFav,
  onAdd,
  onMoveToBag,
  onInc,
  onDec,
  onOpen,
  layout = 'rail',
  index = 0,
}) {
  const rail = layout === 'rail'
  const maxStock = typeof item.stock === 'number' ? item.stock : item.inStock === false ? 0 : 99
  const outOfStock = maxStock <= 0 || item.inStock === false
  const atStockLimit = qty >= maxStock
  const detailId = useId()
  const open = () => onOpen && onOpen(item)

  return (
    <article
      className={`product-card bento-card paper-grain group relative flex ${layout === "row" ? "product-row items-center gap-3" : "flex-col"} p-3 transition-shadow duration-200 hover:shadow-md ${
        rail ? 'w-[172px] shrink-0 snap-start sm:w-[196px] lg:w-full' : 'w-full'
      }`}
      style={{ animationDelay: `${Math.min(index, 6) * 35}ms` }}
    >
      <div className={layout === "row" ? "relative w-2/5 max-w-44" : "relative"}>
        <button
          type="button"
          id={detailId}
          onClick={open}
          aria-label={`${item.name}, ${formatINR(item.price)}. Open product details`}
          className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[var(--color-warm-ivory)]"
        >
          <div className="h-[82%] w-[82%] transition-transform duration-200 group-hover:scale-105">
            <ProductImage
              src={item.image}
              alt={item.name}
              emoji={item.emoji}
              badgeClassName={item.badge}
              className={outOfStock ? "size-full saturate-50" : "size-full"}
              emojiClassName="text-[40px]"
            />
          </div>
          {outOfStock && (
            <span className="absolute bottom-2 left-2 rounded-full bg-[var(--color-text-primary)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-white)]">
              Out of stock
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleFav(item.id)}
          aria-label={favorite ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
          aria-pressed={favorite}
          className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-full"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-white)] shadow-sm transition active:scale-95">
            <Heart
              className={`h-4 w-4 ${
                favorite
                  ? 'fill-[var(--color-error)] text-[var(--color-error)]'
                  : 'text-[var(--color-text-secondary)]'
              }`}
              strokeWidth={2}
            />
          </span>
        </button>
      </div>

      <div className="relative z-[2] flex min-w-0 flex-1 flex-col pt-2">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
          {item.brand}
        </p>
        <label htmlFor={detailId}
          className="flex cursor-pointer items-center mt-0.5 min-h-11 text-left text-sm font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-emerald)]"
        >
          {item.name}
        </label>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-0.5 text-xs font-semibold tabular-nums text-[var(--color-text-primary)]">
            <Star className="size-4 fill-[var(--color-amber)] text-[var(--color-amber)]" />
            {item.rating.toFixed(1)}
          </span>
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            {item.unit}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-1 leading-none">
            <span className="text-lg font-bold tabular-nums tracking-tight text-[var(--color-text-primary)]">
              {formatINR(item.price)}
            </span>
            {item.mrp > item.price && (
              <span className="text-[0.6875rem] font-medium tabular-nums text-[var(--color-text-secondary)] line-through">
                {formatINR(item.mrp)}
              </span>
            )}
          </div>

          {outOfStock && qty === 0 ? (
            <button
              type="button"
              disabled
              aria-label={`${item.name} is out of stock`}
              className="flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[var(--color-disabled)] px-3 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)]"
            >
              Sold out
            </button>
          ) : !qty && onMoveToBag ? (
            <button type="button" onClick={() => onMoveToBag(item.id)}
              aria-label={`Move ${item.name} to cart`} className="btn-emerald min-h-11 w-full text-sm font-semibold">
              Move to Cart
            </button>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              aria-label={`Add ${item.name} to cart`}
              className="btn-emerald flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1 px-3 text-sm font-semibold active:scale-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span className="sr-only sm:not-sr-only">Add</span>
            </button>
          ) : (
            <div className="quantity-controls flex min-h-11 shrink-0 items-center rounded-xl bg-[var(--color-emerald)] text-[var(--color-white)]">
              <button
                type="button"
                onClick={() => onDec(item.id)}
                aria-label={`Remove one ${item.name}`}
                className="flex h-11 w-11 items-center justify-center rounded-l-xl transition hover:bg-[var(--color-emerald-hover)] active:scale-95"
              >
                <Minus className="size-4" strokeWidth={2.5} />
              </button>
              <span className="animate-pop min-w-[18px] text-center text-sm font-bold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onInc(item.id)}
                disabled={atStockLimit}
                aria-label={`Add one more ${item.name}`}
                className="flex h-11 w-11 items-center justify-center rounded-r-xl transition hover:bg-[var(--color-emerald-hover)] active:scale-95 disabled:opacity-45"
              >
                <Plus className="size-4" strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
