import { useState } from 'react'
import { ShoppingBag, Zap } from 'lucide-react'

/**
 * Renders the 3D kraft-and-emerald paper bag (/images/bag.png) with a crisp
 * QuickAI brand badge overlaid on the front face of the bag.
 * `compact` uses fixed small sizes (for the receipt / tracker thumbnails).
 */
export default function BrandedBag({
  alt = 'QuickAI 3D grocery bag',
  className = 'h-full w-full',
  imgClassName = '',
  compact = false,
  iconClassName = 'h-36 w-36 text-emerald-500',
}) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={`relative [container-type:inline-size] ${className}`}>
      {failed ? (
        <div className="flex h-full w-full items-center justify-center">
          <ShoppingBag className={iconClassName} strokeWidth={1.4} />
        </div>
      ) : (
        <img
          src="/images/bag.png"
          alt={alt}
          draggable={false}
          onError={() => setFailed(true)}
          className={`h-full w-full select-none object-contain ${imgClassName}`}
        />
      )}

      {/* QuickAI badge printed on the front face of the bag */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[59%] flex -translate-x-1/2 -translate-y-1/2 items-center rounded-full bg-white/95 ring-1 ring-emerald-500/25 shadow-[0_10px_18px_-10px_rgba(23,24,26,0.45)] ${
          compact
            ? 'gap-[3px] px-[5px] py-[2px]'
            : 'gap-[1.7cqw] rounded-[2.2cqw] px-[2.4cqw] py-[1.4cqw]'
        }`}
      >
        <span
          className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-400 to-emerald-600 text-white ${
            compact ? 'h-[11px] w-[11px] rounded-[3px]' : 'h-[6.2cqw] w-[6.2cqw] rounded-[1.6cqw]'
          }`}
        >
          <Zap
            className={compact ? 'h-[7px] w-[7px] fill-white' : 'h-[3.9cqw] w-[3.9cqw] fill-white'}
            strokeWidth={1.6}
          />
        </span>
        <span
          className={`whitespace-nowrap font-extrabold leading-none tracking-tight ${
            compact ? 'text-[8px]' : 'text-[5.6cqw]'
          }`}
          style={{ color: '#4B3FE4' }}
        >
          Quick<span className="text-[#10B981]">AI</span>
        </span>
      </span>
    </div>
  )
}
