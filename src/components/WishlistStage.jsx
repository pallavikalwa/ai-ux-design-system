import { ArrowLeft, Heart, Sparkles } from 'lucide-react'
import ProductCard from './ProductCard'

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
      <header className="glass-header sticky top-0 z-20 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
            >
              <ArrowLeft />
            </button>
            <div>
              <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-[var(--color-error)]">
                Saved for later
              </p>
              <h1 className="font-[var(--font-manrope)] text-[1.375rem] font-bold leading-tight text-[var(--color-text-primary)]">
                Your Wishlist
              </h1>
            </div>
          </div>
          <span className="glass-pill flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold tabular-nums text-[var(--color-error)]">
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
            <h2 className="mt-4 font-[var(--font-manrope)] text-xl font-bold text-[var(--color-text-primary)]">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Tap the heart icon on any product to save it here for later.
            </p>
            <button
              type="button"
              onClick={onExplore}
              className="btn-emerald mt-5 inline-flex h-12 items-center gap-2 px-6 text-sm font-semibold"
            >
              <Sparkles className="h-4 w-4" />
              Explore products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {items.map(item => (
              <ProductCard key={item.id} item={item} layout="grid" favorite
                qty={bag[item.id] || 0} onToggleFav={onToggleFav}
                onMoveToBag={onMoveToBag} onOpen={onOpenProduct} onInc={onInc} onDec={onDec} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
