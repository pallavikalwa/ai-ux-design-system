import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Sheet({
  title,
  subtitle,
  onClose,
  children,
  tone = 'light',
  headerIcon,
  heightClass = '',
}) {
  const dark = tone === 'dark'

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="absolute inset-0 z-[60] flex flex-col justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 cursor-default bg-neutral-900/45 backdrop-blur-[3px]"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`animate-sheet-up relative flex max-h-[90%] flex-col overflow-hidden rounded-t-[2.1rem] ${
          dark
            ? 'bg-neutral-950 text-white ring-1 ring-white/10'
            : 'border border-stone-200/60 bg-white/90 text-neutral-900 backdrop-blur-md'
        } shadow-[0_-28px_60px_-20px_rgba(0,0,0,0.45)] ${heightClass}`}
      >
        <div
          className={`mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full ${
            dark ? 'bg-white/20' : 'bg-neutral-200'
          }`}
        />
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {headerIcon}
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-extrabold tracking-tight">{title}</h3>
              {subtitle && (
                <p className={`truncate text-[11px] font-medium ${dark ? 'text-stone-600' : 'text-stone-600'}`}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
              dark
                ? 'bg-white/10 text-white hover:bg-white/20'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}
