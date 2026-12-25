import { useEffect, useState } from 'react'
import { Check, Mic, Sparkles } from 'lucide-react'
import Sheet from './Sheet'
import ProductImage from './ProductImage'
import { ITEMS_BY_ID, formatINR } from '../data/items'

const TRANSCRIPT = 'Add milk, brown bread, and eggs'
const BARS = [10, 18, 28, 16, 34, 22, 40, 26, 14, 30, 20, 36, 12, 24, 32, 18, 26, 14]
const MATCHED_IDS = ['milk', 'bread', 'eggs']

export default function MicModal({ onClose, onAdd }) {
  const [phase, setPhase] = useState('listening')
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setPhase('typing'), 700)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (phase !== 'typing') return undefined
    if (typed >= TRANSCRIPT.length) {
      const done = setTimeout(() => setPhase('done'), 200)
      return () => clearTimeout(done)
    }
    const timer = setTimeout(() => setTyped((n) => n + 1), 24)
    return () => clearTimeout(timer)
  }, [phase, typed])

  const matched = MATCHED_IDS.map((id) => ITEMS_BY_ID[id]).filter(Boolean)
  const total = matched.reduce((sum, item) => sum + item.price, 0)
  const shownText = phase === 'listening' ? '' : TRANSCRIPT.slice(0, typed)
  const finished = phase === 'done'

  return (
    <Sheet
      title="Voice Preview (Offline Demo)"
      subtitle="Simulated fixture · no mic used · Live AI disabled"
      onClose={onClose}
      headerIcon={
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-ai-lavender)] text-[var(--color-ai-indigo)]">
          <Mic className="h-5 w-5" />
        </span>
      }
    >
      <div className="px-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
        <div className="relative mx-auto mt-1 flex h-24 w-24 items-center justify-center">
          {!finished && (
            <span className="animate-pulse-ring absolute h-16 w-16 rounded-full bg-[var(--color-ai-indigo)]/30" />
          )}
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-ai-indigo)] text-[var(--color-white)]">
            {finished ? <Check className="h-7 w-7" strokeWidth={2.5} /> : <Mic className="h-7 w-7" />}
          </span>
        </div>

        <div className="mt-1 flex h-12 items-center justify-center gap-1" aria-hidden="true">
          {BARS.map((height, i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-[var(--color-ai-indigo)]/60"
              style={{
                height: `${height}px`,
                animation: finished ? 'none' : `wave 0.9s ease-in-out ${(i % 7) * 0.09}s infinite`,
              }}
            />
          ))}
        </div>

        <div className="ai-surface mt-2 min-h-[72px] rounded-2xl border border-[var(--color-ai-indigo)]/15 px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-ai-indigo)]">
            {finished ? 'Demo Transcript' : phase === 'typing' ? 'Previewing' : 'Preparing fixture'}
          </p>
          <p className="mt-1 text-[15px] font-semibold leading-snug text-[var(--color-text-primary)]">
            {phase === 'listening' ? 'Simulated voice input preview…' : `“${shownText}${finished ? '”' : ''}`}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {matched.map((item) => (
            <div
              key={item.id}
              className={`bento-card flex flex-col items-center p-2 text-center transition-opacity ${
                finished ? 'opacity-100' : 'opacity-45'
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-warm-ivory)] p-1">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  emoji={item.emoji}
                  badgeClassName={item.badge}
                  className="h-full w-full rounded-lg"
                  emojiClassName="text-xl"
                />
              </div>
              <p className="mt-1.5 max-w-full truncate text-[11px] font-semibold text-[var(--color-text-primary)]">
                {item.name}
              </p>
              <p className="text-[11px] font-bold tabular-nums text-[var(--color-text-secondary)]">
                {formatINR(item.price)}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onAdd(MATCHED_IDS, 'Demo items added to your bag')}
          className="btn-emerald mt-4 flex h-12 w-full items-center justify-center gap-2 text-[15px] font-semibold active:scale-[0.98]"
        >
          <Sparkles className="h-4 w-4" />
          Confirm &amp; Add 3 Items ·{' '}
          <span className="tabular-nums">{formatINR(total)}</span>
        </button>
      </div>
    </Sheet>
  )
}
