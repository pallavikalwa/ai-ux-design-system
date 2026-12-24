import { ArrowLeft, Heart, Minus, Plus, ShoppingBag, Sparkles, Star } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatINR } from '../data/items'

export default function WishlistStage({
  items,
  bag,
  onInc,
  onDec,
  onToggleFav,
  onMoveToBag,
  onBack,
  onExplore,
  onOpenProduct,
}) {
  return (
    <div className="animate-slide-in-right paper-bg absolute inset-0 z-40 flex flex-col">
      {/* header */}
      <div className="glass-header sticky top-0 z-20 flex items-center justify-between gap-3 px-4 pb-3 pt-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <div className="text-center">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-rose-500">Saved for later</p>
          <h2 className="text-[17px] font-extrabold leading-tight tracking-tight text-neutral-900">Your Wishlist</h2>
        </div>
        <span className="glass-pill flex h-10 min-w-10 items-center justify-center gap-1 rounded-full px-3 text-[11.5px] font-extrabold text-rose-500 shadow-sm">
          <Heart className="h-3.5 w-3.5 fill-rose-500" />
          {items.length}
        </span>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-4 pb-28">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center pb-16 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-rose-100 to-rose-50 text-rose-500 ring-1 ring-black/5 shadow-[0_18px_30px_-18px_rgba(23,24,26,0.4)]">
              <Heart className="h-11 w-11" strokeWidth={1.6} />
            </div>
            <h3 className="mt-4 text-[16px] font-extrabold text-neutral-900">Your wishlist is empty</h3>
            <p className="mt-1 max-w-[230px] text-[12px] font-medium text-neutral-500">
              Tap the heart on any product card to save it here for later.
            </p>
            <button
              type="button"
              onClick={onExplore}
              className="mt-4 flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark px-6 text-[12.5px] font-bold text-white shadow-[0_18px_30px_-14px_rgba(16,185,129,0.95)] transition active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              Explore products
            </button>
          </div>
        ) : (
          <>
            <p className="px-1 pb-3 text-[11px] font-semibold text-neutral-500">
              {items.length} saved {items.length === 1 ? 'item' : 'items'} · move your favourites to the bag in one tap.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {items.map((item, i) => {
                const qty = bag[item.id] || 0
                const outOfStock = item.inStock === false
                return (
                  <article
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenProduct && onOpenProduct(item)}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onOpenProduct && onOpenProduct(item)
                      }
                    }}
                    aria-label={`${item.name}, ${formatINR(item.price)}. Open product details`}
                    className="bento-card animate-rise relative flex cursor-pointer flex-col rounded-2xl p-2.5"
                    style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}
                  >
                    <div
                      className={`relative flex h-[124px] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${item.tint}`}
                    >
                      <span className="absolute bottom-2.5 left-1/2 h-2.5 w-16 -translate-x-1/2 rounded-[50%] bg-black/10 blur-[5px]" />
                      <div className="h-[80%] w-[72%] -rotate-3">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          emoji={item.emoji}
                          badgeClassName={item.badge}
                          className="h-full w-full rounded-xl"
                          emojiClassName="text-[38px]"
                          imgClassName="drop-shadow-[0_14px_12px_rgba(23,24,26,0.2)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onToggleFav(item.id)
                        }}
                        aria-label={`Remove ${item.name} from wishlist`}
                        aria-pressed="true"
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 ring-1 ring-black/5 shadow-sm backdrop-blur transition active:scale-90"
                      >
                        <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col px-1 pt-2.5">
                      <p className="truncate text-[9.5px] font-bold uppercase tracking-[0.1em] text-stone-600">
                        {item.brand}
                      </p>
                      <p className="mt-0.5 truncate text-[12.5px] font-bold leading-tight text-neutral-900">
                        {item.name}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className="flex items-center gap-0.5 text-[10.5px] font-bold text-neutral-700">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {item.rating.toFixed(1)}
                        </span>
                        <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[9px] font-bold text-neutral-500">
                          {item.unit}
                        </span>
                      </div>

                      <div className="mt-2 flex items-baseline gap-1 leading-none">
                        <span className="text-[14.5px] font-extrabold tracking-tight text-neutral-900">
                          {formatINR(item.price)}
                        </span>
                        <span className="text-[10px] font-semibold text-stone-600 line-through">
                          {formatINR(item.mrp)}
                        </span>
                      </div>

                      <div className="mt-2.5">
                        {outOfStock ? (
                          <button
                            type="button"
                            disabled
                            className="flex h-9 w-full items-center justify-center rounded-[0.8rem] bg-neutral-200 text-[11px] font-extrabold uppercase tracking-wide text-neutral-500"
                          >
                            Out of stock
                          </button>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              onMoveToBag(item.id)
                            }}
                            aria-label={`Move ${item.name} to bag`}
                            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-[0.8rem] bg-gradient-to-r from-accent to-accent-dark text-[11.5px] font-bold text-white shadow-[0_12px_20px_-10px_rgba(16,185,129,0.95)] transition active:scale-95"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Move to Bag
                          </button>
                        ) : (
                          <div className="flex h-9 w-full items-center justify-between rounded-[0.8rem] bg-accent px-1 text-white shadow-[0_12px_20px_-10px_rgba(16,185,129,0.95)]">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                onDec(item.id)
                              }}
                              aria-label={`Remove one ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-[0.65rem] transition hover:bg-white/20 active:scale-90"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={3} />
                            </button>
                            <span className="text-[11px] font-extrabold tabular-nums">{qty} in bag</span>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                onInc(item.id)
                              }}
                              aria-label={`Add one more ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-[0.65rem] transition hover:bg-white/20 active:scale-90"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
