import { useEffect, useState } from 'react'

/**
 * Shows the catalogue illustration and falls back to an emoji badge
 * when the image cannot be loaded.
 */
export default function ProductImage({
  src,
  alt,
  emoji = '🛒',
  className = '',
  imgClassName = '',
  badgeClassName = 'from-emerald-100 to-emerald-50',
  emojiClassName = 'text-4xl',
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center ${className}`} role="img" aria-label={alt}>
        <div
          className={`flex h-full w-full items-center justify-center rounded-[inherit] bg-gradient-to-br ${badgeClassName} ring-1 ring-black/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_20px_-12px_rgba(23,24,26,0.35)]`}
        >
          <span
            className={`${emojiClassName} select-none leading-none drop-shadow-[0_8px_8px_rgba(23,24,26,0.22)]`}
            aria-hidden="true"
          >
            {emoji}
          </span>
        </div>
      </div>
    )
  }

  return (
    <span className={`block overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        onError={() => setFailed(true)}
        className={`catalogue-photo size-full ${imgClassName} select-none object-contain`}
      />
    </span>
  )
}
