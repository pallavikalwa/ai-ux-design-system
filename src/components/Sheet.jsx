import { useLayoutEffect, useRef } from 'react'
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
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} aria-label={title}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col justify-end bg-transparent open:flex backdrop:bg-black/45 backdrop:backdrop-blur-[2px] lg:items-center lg:justify-center lg:p-6">
      <section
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
              <h3 className="font-[var(--font-manrope)] text-[18px] font-semibold leading-6 tracking-tight">
                {title}
              </h3>
              {subtitle && (
                <p
                  className={`text-[12px] font-medium ${
                    dark ? 'text-white/75' : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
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
    </dialog>
  )
}
