import { Heart, Minus, Plus, Star } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

export default function ProductCard({
  item,
  qty = 0,
  favorite = false,
  onToggleFav,
  onAdd,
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
  const open = () => onOpen && onOpen(item)

  return (
    <article
      className={`bento-card paper-grain group relative flex flex-col p-3 transition-shadow duration-200 hover:shadow-md ${
        rail ? 'w-[172px] shrink-0 snap-start sm:w-[196px]' : 'w-full'
      }`}
      style={{ animationDelay: `${Math.min(index, 6) * 35}ms` }}
    >
      <div className="relative">
        <button
          type="button"
          onClick={open}
          aria-label={`${item.name}, ${formatINR(item.price)}. Open product details`}
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-[var(--color-warm-ivory)] ${
            rail ? 'h-[120px]' : 'aspect-square'
          } ${outOfStock ? 'opacity-70 saturate-[0.65]' : ''}`}
        >
          <div className="h-[82%] w-[82%] transition-transform duration-200 group-hover:scale-105">
            <ProductImage
              src={item.image}
              alt={item.name}
              emoji={item.emoji}
              badgeClassName={item.badge}
              className="h-full w-full rounded-xl"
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

      <div className="relative z-[2] flex flex-1 flex-col pt-2.5">
        <p className="truncate text-[11px] font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
          {item.brand}
        </p>
        <button
          type="button"
          onClick={open}
          className="mt-0.5 min-h-[24px] truncate text-left text-[14px] font-semibold leading-5 text-[var(--color-text-primary)] hover:text-[var(--color-emerald)]"
        >
          {item.name}
        </button>

        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="flex items-center gap-0.5 text-[12px] font-semibold tabular-nums text-[var(--color-text-primary)]">
            <Star className="h-3.5 w-3.5 fill-[var(--color-amber)] text-[var(--color-amber)]" />
            {item.rating.toFixed(1)}
          </span>
          <span className="rounded-md bg-[var(--color-warm-ivory)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
            {item.unit}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-1 leading-none">
            <span className="text-[16px] font-bold tabular-nums tracking-tight text-[var(--color-text-primary)]">
              {formatINR(item.price)}
            </span>
            {item.mrp > item.price && (
              <span className="text-[11px] font-medium tabular-nums text-[var(--color-text-secondary)] line-through">
                {formatINR(item.mrp)}
              </span>
            )}
          </div>

          {outOfStock && qty === 0 ? (
            <button
              type="button"
              disabled
              aria-label={`${item.name} is out of stock`}
              className="flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[var(--color-disabled)] px-3 text-[11px] font-semibold text-[var(--color-text-secondary)]"
            >
              Sold out
            </button>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              aria-label={`Add ${item.name} to bag`}
              className="btn-emerald flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1 px-3 text-[13px] font-semibold active:scale-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span className="sr-only sm:not-sr-only">Add</span>
            </button>
          ) : (
            <div className="animate-pop flex h-11 shrink-0 items-center rounded-xl bg-[var(--color-emerald)] text-[var(--color-white)]">
              <button
                type="button"
                onClick={() => onDec(item.id)}
                aria-label={`Remove one ${item.name}`}
                className="flex h-11 w-9 items-center justify-center rounded-l-xl transition hover:bg-[var(--color-emerald-hover)] active:scale-95"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
              <span className="min-w-[18px] text-center text-[13px] font-bold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onInc(item.id)}
                disabled={atStockLimit}
                aria-label={`Add one more ${item.name}`}
                className="flex h-11 w-9 items-center justify-center rounded-r-xl transition hover:bg-[var(--color-emerald-hover)] active:scale-95 disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
