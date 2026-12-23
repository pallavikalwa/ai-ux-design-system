import { Heart, Minus, Plus, Star } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

export default function ProductCard({
  item,
  qty,
  favorite,
  onToggleFav,
  onAdd,
  onInc,
  onDec,
  layout = 'rail',
  index = 0,
}) {
  const rail = layout === 'rail'
  const outOfStock = item.inStock === false

  return (
    <article
      className={`animate-rise group relative flex flex-col rounded-[1.6rem] bg-white p-2.5 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-22px_rgba(23,24,26,0.45)] transition-transform duration-300 hover:-translate-y-1 ${
        rail ? 'w-[160px] shrink-0 snap-start' : 'w-full'
      }`}
      style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-[1.2rem] bg-gradient-to-br ${item.tint} ${
          rail ? 'h-[112px]' : 'h-[124px]'
        } ${outOfStock ? 'opacity-70 saturate-[0.7]' : ''}`}
      >
        {outOfStock && (
          <span className="absolute bottom-2 left-2 z-10 rounded-full bg-neutral-900/85 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
            Out of stock
          </span>
        )}
        <span className="absolute bottom-2.5 left-1/2 h-2.5 w-16 -translate-x-1/2 rounded-[50%] bg-black/10 blur-[5px]" />
        <div
          className="h-[80%] w-[72%] -rotate-3 transition-transform duration-500 group-hover:scale-105"
          style={{ animation: `floatSoft ${5 + (index % 3)}s ease-in-out ${index * 0.25}s infinite` }}
        >
          <ProductImage
            src={item.image}
            alt={item.name}
            emoji={item.emoji}
            badgeClassName={item.badge}
            className="h-full w-full rounded-[1.2rem]"
            emojiClassName="text-[38px]"
            imgClassName="drop-shadow-[0_14px_12px_rgba(23,24,26,0.2)]"
          />
        </div>
        <button
          type="button"
          onClick={() => onToggleFav(item.id)}
          aria-label={favorite ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`}
          aria-pressed={favorite}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 ring-1 ring-black/5 shadow-sm backdrop-blur transition active:scale-90"
        >
          <Heart
            className={`h-3.5 w-3.5 transition ${
              favorite ? 'fill-rose-500 text-rose-500' : 'text-neutral-400'
            }`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-2.5">
        <p className="truncate text-[9.5px] font-bold uppercase tracking-[0.1em] text-neutral-400">
          {item.brand}
        </p>
        <p className="mt-0.5 truncate text-[12.5px] font-bold leading-tight text-neutral-900">{item.name}</p>

        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="flex items-center gap-0.5 text-[10.5px] font-bold text-neutral-700">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {item.rating.toFixed(1)}
          </span>
          <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[9px] font-bold text-neutral-500">
            {item.unit}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-1">
          <div className="flex min-w-0 items-baseline gap-1 leading-none">
            <span className="text-[14.5px] font-extrabold tracking-tight text-neutral-900">
              {formatINR(item.price)}
            </span>
            <span className="text-[10px] font-semibold text-neutral-400 line-through">
              {formatINR(item.mrp)}
            </span>
          </div>

          {outOfStock && qty === 0 ? (
            <button
              type="button"
              disabled
              aria-label={`${item.name} is out of stock`}
              className="flex h-8 shrink-0 items-center justify-center rounded-[0.7rem] bg-neutral-200 px-2.5 text-[10px] font-extrabold uppercase tracking-wide text-neutral-500"
            >
              Sold out
            </button>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              aria-label={`Add ${item.name} to bag`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.7rem] bg-accent text-white shadow-[0_10px_18px_-8px_rgba(91,77,245,0.95)] transition hover:bg-accent-dark active:scale-90"
            >
              <Plus className="h-4 w-4" strokeWidth={3} />
            </button>
          ) : (
            <div className="animate-pop flex h-8 shrink-0 items-center rounded-[0.7rem] bg-accent px-0.5 text-white shadow-[0_10px_18px_-8px_rgba(91,77,245,0.95)]">
              <button
                type="button"
                onClick={() => onDec(item.id)}
                aria-label={`Remove one ${item.name}`}
                className="flex h-7 w-[22px] items-center justify-center rounded-[0.55rem] transition hover:bg-white/20 active:scale-90"
              >
                <Minus className="h-3 w-3" strokeWidth={3} />
              </button>
              <span className="min-w-[14px] text-center text-[11.5px] font-extrabold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onInc(item.id)}
                aria-label={`Add one more ${item.name}`}
                className="flex h-7 w-[22px] items-center justify-center rounded-[0.55rem] transition hover:bg-white/20 active:scale-90"
              >
                <Plus className="h-3 w-3" strokeWidth={3} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
