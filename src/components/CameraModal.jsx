import { useEffect, useState } from 'react'
import { Camera, ScanLine, Zap } from 'lucide-react'
import Sheet from './Sheet'
import ProductImage from './ProductImage'
import { ITEMS_BY_ID, formatINR } from '../data/items'

export default function CameraModal({ onClose, onAdd }) {
  const coffee = ITEMS_BY_ID.coffee
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setLocked(true), 1500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Sheet
      title="Scan & Add"
      subtitle={locked ? 'Instant Coffee Jar detected' : 'Point at any product…'}
      tone="dark"
      onClose={onClose}
      headerIcon={
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
          <Camera className="h-4 w-4" />
        </span>
      }
    >
      <div className="px-5 pb-5">
        {/* dark viewfinder */}
        <div className="relative h-[300px] overflow-hidden rounded-[1.6rem] bg-[#0A0D11] ring-1 ring-white/10">
          {/* faux scene light */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgba(255,255,255,0.14),transparent_58%)]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />

          {/* top HUD */}
          <div className="absolute left-3.5 top-3.5 z-10 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
            {locked ? 'Match found' : 'Scanning'}
          </div>
          <div className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/80 backdrop-blur">
            <Zap className="h-3.5 w-3.5" />
          </div>

          {/* product in view */}
          <div className="absolute inset-0 flex items-center justify-center">
            <ProductImage
              src={coffee.image}
              alt={coffee.name}
              emoji={coffee.emoji}
              badgeClassName={coffee.badge}
              className="h-32 w-32 rounded-[1.6rem]"
              emojiClassName="text-6xl"
              imgClassName="drop-shadow-[0_22px_26px_rgba(0,0,0,0.65)]"
            />
          </div>

          {/* emerald scanning bounding box */}
          <div
            className={`absolute left-1/2 top-1/2 h-[190px] w-[190px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.5rem] border-2 transition-colors duration-500 ${
              locked
                ? 'border-emerald-400 bg-emerald-400/[0.06] shadow-[0_0_0_9999px_rgba(0,0,0,0.45),0_0_36px_rgba(16,185,129,0.45)]'
                : 'border-emerald-400/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.4),0_0_26px_rgba(16,185,129,0.3)]'
            }`}
          >
            {/* corner ticks */}
            <span className="absolute left-1.5 top-1.5 h-5 w-5 rounded-tl-lg border-l-[3px] border-t-[3px] border-emerald-300" />
            <span className="absolute right-1.5 top-1.5 h-5 w-5 rounded-tr-lg border-r-[3px] border-t-[3px] border-emerald-300" />
            <span className="absolute bottom-1.5 left-1.5 h-5 w-5 rounded-bl-lg border-b-[3px] border-l-[3px] border-emerald-300" />
            <span className="absolute bottom-1.5 right-1.5 h-5 w-5 rounded-br-lg border-b-[3px] border-r-[3px] border-emerald-300" />
            {/* scan line */}
            {!locked && (
              <span className="animate-scan absolute left-3 right-3 top-0 h-[2px] rounded-full bg-emerald-300 shadow-[0_0_20px_5px_rgba(52,211,153,0.85)]" />
            )}
          </div>

          {/* detected label */}
          <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
            <span
              className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-bold shadow-lg transition-all duration-500 ${
                locked
                  ? 'animate-pop bg-emerald-500 text-white shadow-[0_14px_26px_-10px_rgba(16,185,129,0.95)]'
                  : 'bg-white/10 text-white/70 ring-1 ring-white/15 backdrop-blur'
              }`}
            >
              {locked ? (
                <>
                  <ScanLine className="h-3.5 w-3.5" />
                  {coffee.name} · {formatINR(coffee.price)}
                  <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[9.5px] font-extrabold">98% match</span>
                </>
              ) : (
                <>Hold steady…</>
              )}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAdd([coffee.id], 'Instant Coffee Jar added to your bag')}
          className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[13.5px] font-bold text-white shadow-[0_22px_40px_-16px_rgba(91,77,245,0.95)] transition active:scale-[0.98]"
        >
          <ScanLine className="h-[18px] w-[18px]" />
          Add Detected Item
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[12px] font-extrabold">{formatINR(coffee.price)}</span>
        </button>
      </div>
    </Sheet>
  )
}
