import { useEffect, useRef } from 'react'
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
  const closeRef = useRef(null)
  const returnFocusRef = useRef(null)

  useEffect(() => {
    returnFocusRef.current = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (returnFocusRef.current && typeof returnFocusRef.current.focus === 'function') {
        returnFocusRef.current.focus({ preventScroll: true })
      }
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end lg:items-center lg:justify-center lg:p-6">
      <button
        type="button"
        aria-label="Close overlay"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 cursor-default bg-black/45 backdrop-blur-[2px]"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`animate-sheet-up relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[24px] lg:max-h-[85dvh] lg:max-w-[520px] lg:rounded-[24px] ${
          dark
            ? 'bg-[var(--color-text-primary)] text-[var(--color-white)] ring-1 ring-white/10'
            : 'border border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-primary)]'
        } shadow-2xl ${heightClass}`}
      >
        <div
          className={`mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full lg:hidden ${
            dark ? 'bg-white/20' : 'bg-[var(--color-border)]'
          }`}
        />
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {headerIcon}
            <div className="min-w-0">
              <h3 className="truncate font-[var(--font-manrope)] text-[18px] font-semibold leading-6 tracking-tight">
                {title}
              </h3>
              {subtitle && (
                <p
                  className={`truncate text-[12px] font-medium ${
                    dark ? 'text-white/75' : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-95 ${
              dark
                ? 'bg-white/10 text-[var(--color-white)] hover:bg-white/20'
                : 'bg-[var(--color-warm-ivory)] text-[var(--color-text-primary)] hover:bg-[var(--color-warm-oat)]'
            }`}
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}
