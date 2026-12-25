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
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-20 px-4 py-3 lg:px-8">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-error)]">
                Saved for later
              </p>
              <h1 className="font-[var(--font-manrope)] text-[22px] font-bold leading-tight text-[var(--color-text-primary)]">
                Your Wishlist
              </h1>
            </div>
          </div>
          <span className="glass-pill flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold tabular-nums text-[var(--color-error)]">
            <Heart className="h-4 w-4 fill-[var(--color-error)]" />
            {items.length}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 pb-28 pt-5 lg:px-8 lg:pb-12">
        {items.length === 0 ? (
          <div className="bento-card mx-auto max-w-[420px] p-8 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-warm-ivory)] text-[var(--color-error)]">
              <Heart className="h-8 w-8" strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-[var(--font-manrope)] text-[20px] font-bold text-[var(--color-text-primary)]">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
              Tap the heart icon on any product to save it here for later.
            </p>
            <button
              type="button"
              onClick={onExplore}
              className="btn-emerald mt-5 inline-flex h-12 items-center gap-2 px-6 text-[14px] font-semibold"
            >
              <Sparkles className="h-4 w-4" />
              Explore products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {items.map((item) => {
              const qty = bag[item.id] || 0
              const maxStock = typeof item.stock === 'number' ? item.stock : item.inStock === false ? 0 : 99
              const outOfStock = maxStock <= 0 || item.inStock === false
              return (
                <article key={item.id} className="bento-card paper-grain flex flex-col p-3">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => onOpenProduct && onOpenProduct(item)}
                      className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[var(--color-warm-ivory)]"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        emoji={item.emoji}
                        badgeClassName={item.badge}
                        className="h-[80%] w-[80%]"
                        emojiClassName="text-[40px]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFav(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      aria-pressed="true"
                      className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-full"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-white)] shadow-sm">
                        <Heart className="h-4 w-4 fill-[var(--color-error)] text-[var(--color-error)]" />
                      </span>
                    </button>
                  </div>

                  <div className="relative z-[2] flex flex-1 flex-col pt-2.5">
                    <p className="truncate text-[11px] font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
                      {item.brand}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenProduct && onOpenProduct(item)}
                      className="mt-0.5 truncate text-left text-[14px] font-semibold text-[var(--color-text-primary)]"
                    >
                      {item.name}
                    </button>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="flex items-center gap-0.5 text-[12px] font-semibold tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[var(--color-amber)] text-[var(--color-amber)]" />
                        {item.rating.toFixed(1)}
                      </span>
                      <span className="rounded-md bg-[var(--color-warm-ivory)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
                        {item.unit}
                      </span>
                    </div>
                    <p className="mt-2 text-[16px] font-bold tabular-nums text-[var(--color-text-primary)]">
                      {formatINR(item.price)}
                    </p>

                    <div className="mt-auto pt-3">
                      {outOfStock ? (
                        <button
                          type="button"
                          disabled
                          className="flex h-11 w-full items-center justify-center rounded-xl bg-[var(--color-disabled)] text-[12px] font-semibold text-[var(--color-text-secondary)]"
                        >
                          Out of stock
                        </button>
                      ) : qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onMoveToBag(item.id)}
                          aria-label={`Move ${item.name} to bag`}
                          className="btn-emerald flex h-11 w-full items-center justify-center gap-1.5 text-[13px] font-semibold"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Move to Bag
                        </button>
                      ) : (
                        <div className="flex h-11 w-full items-center justify-between rounded-xl bg-[var(--color-emerald)] text-[var(--color-white)]">
                          <button
                            type="button"
                            onClick={() => onDec(item.id)}
                            aria-label={`Remove one ${item.name}`}
                            className="flex h-11 w-10 items-center justify-center rounded-l-xl hover:bg-[var(--color-emerald-hover)]"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="text-[13px] font-bold tabular-nums">{qty} in bag</span>
                          <button
                            type="button"
                            onClick={() => onInc(item.id)}
                            disabled={qty >= maxStock}
                            aria-label={`Add one more ${item.name}`}
                            className="flex h-11 w-10 items-center justify-center rounded-r-xl hover:bg-[var(--color-emerald-hover)] disabled:opacity-45"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
