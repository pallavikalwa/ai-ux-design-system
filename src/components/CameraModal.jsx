import { useEffect, useState } from 'react'
import { Camera, ScanLine } from 'lucide-react'
import Sheet from './Sheet'
import ProductImage from './ProductImage'
import { ITEMS_BY_ID, formatINR } from '../data/items'

export default function CameraModal({ onClose, onAdd }) {
  const coffee = ITEMS_BY_ID.coffee
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setLocked(true), 700)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Sheet
      title="Scan Preview (Offline Demo)"
      subtitle="Simulated fixture · no camera used · Live AI disabled"
      tone="dark"
      onClose={onClose}
      headerIcon={
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-ai-indigo)]/30 text-[var(--color-white)]">
          <Camera className="h-5 w-5" />
        </span>
      }
    >
      <div className="px-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
        <div className="relative h-[260px] overflow-hidden rounded-2xl bg-black ring-1 ring-white/15">
          <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-[11px] font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-[var(--color-amber)]" />
            {locked ? 'Demo fixture ready' : 'Offline preview…'}
          </div>

          <div className="absolute inset-0 flex items-center justify-center">
            <ProductImage
              src={coffee.image}
              alt={coffee.name}
              emoji={coffee.emoji}
              badgeClassName={coffee.badge}
              className="h-32 w-32 rounded-2xl"
              emojiClassName="text-6xl"
            />
          </div>

          <div className="absolute left-1/2 top-1/2 h-[180px] w-[180px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border-2 border-[var(--color-ai-indigo)]">
            {!locked && (
              <span className="animate-scan absolute left-3 right-3 top-0 h-[2px] rounded-full bg-[var(--color-ai-indigo)]" />
            )}
          </div>

          <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2">
            <span className="flex items-center gap-2 whitespace-nowrap rounded-full bg-[var(--color-text-primary)]/90 px-3.5 py-1.5 text-[12px] font-semibold text-white ring-1 ring-white/20">
              <ScanLine className="h-3.5 w-3.5" />
              {locked ? `${coffee.name} · Demo fixture` : 'Preparing preview…'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAdd([coffee.id], `${coffee.name} added to your bag`)}
          className="btn-emerald mt-4 flex h-12 w-full items-center justify-center gap-2 text-[15px] font-semibold active:scale-[0.98]"
        >
          <ScanLine className="h-4 w-4" />
          Confirm &amp; Add Demo Item ·{' '}
          <span className="tabular-nums">{formatINR(coffee.price)}</span>
        </button>
      </div>
    </Sheet>
  )
}
