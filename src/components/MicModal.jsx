import { useEffect, useState } from 'react'
import { Check, Mic, Sparkles } from 'lucide-react'
import Sheet from './Sheet'
import ProductImage from './ProductImage'
import { ITEMS_BY_ID, formatINR } from '../data/items'

const TRANSCRIPT = 'Add milk, brown bread, and eggs'
const BARS = [10, 18, 28, 16, 34, 22, 40, 26, 14, 30, 20, 36, 12, 24, 32, 18, 26, 14, 30, 22, 16, 10]
const MATCHED_IDS = ['milk', 'bread', 'eggs']

export default function MicModal({ onClose, onAdd }) {
  const [phase, setPhase] = useState('listening') // listening → typing → done
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setPhase('typing'), 1500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (phase !== 'typing') return undefined
    if (typed >= TRANSCRIPT.length) {
      const done = setTimeout(() => setPhase('done'), 280)
      return () => clearTimeout(done)
    }
    const timer = setTimeout(() => setTyped((n) => n + 1), 38)
    return () => clearTimeout(timer)
  }, [phase, typed])

  const matched = MATCHED_IDS.map((id) => ITEMS_BY_ID[id])
  const total = matched.reduce((sum, item) => sum + item.price, 0)
  const shownText = phase === 'listening' ? '' : TRANSCRIPT.slice(0, typed)
  const finished = phase === 'done'

  return (
    <Sheet
      title="Voice Add"
      subtitle={finished ? 'Got it — 3 items matched' : 'Listening to you…'}
      onClose={onClose}
      headerIcon={
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-emerald-700 ring-1 ring-accent/20">
          <Mic className="h-4 w-4" />
        </span>
      }
    >
      <div className="px-5 pb-5">
        {/* mic orb with pulse rings */}
        <div className="relative mx-auto mt-1 flex h-28 w-28 items-center justify-center">
          {!finished && (
            <>
              <span className="animate-pulse-ring absolute h-16 w-16 rounded-full bg-accent/35" />
              <span
                className="animate-pulse-ring absolute h-16 w-16 rounded-full bg-accent/25"
                style={{ animationDelay: '0.6s' }}
              />
            </>
          )}
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-white shadow-[0_18px_30px_-10px_rgba(16,185,129,0.95)]">
            {finished ? <Check className="h-7 w-7" strokeWidth={3} /> : <Mic className="h-7 w-7" />}
          </span>
        </div>

        {/* animated waveform */}
        <div className="mt-1 flex h-14 items-center justify-center gap-[3px]" aria-hidden="true">
          {BARS.map((height, i) => (
            <span
              key={i}
              className={`w-[3px] rounded-full ${
                finished ? 'bg-accent/50' : 'bg-gradient-to-t from-emerald-500 to-emerald-200'
              }`}
              style={{
                height: `${height + 8}px`,
                animation: finished
                  ? 'none'
                  : `wave 0.9s ease-in-out ${(i % 7) * 0.09}s infinite`,
              }}
            />
          ))}
        </div>

        {/* transcript */}
        <div className="mt-2 min-h-[72px] rounded-[1.4rem] bg-[#F7F5F2] px-4 py-3.5 ring-1 ring-black/[0.04]">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-stone-600">
            {finished ? 'Transcript' : phase === 'typing' ? 'Transcribing' : 'Listening'}
          </p>
          {phase === 'listening' ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-stone-600">
              Say something like “Add milk and bread”
              <span className="animate-typing inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              <span
                className="animate-typing inline-block h-1.5 w-1.5 rounded-full bg-accent"
                style={{ animationDelay: '0.15s' }}
              />
              <span
                className="animate-typing inline-block h-1.5 w-1.5 rounded-full bg-accent"
                style={{ animationDelay: '0.3s' }}
              />
            </p>
          ) : (
            <p className="mt-1 text-[14.5px] font-semibold leading-snug text-neutral-900">
              “{shownText}
              {!finished && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-accent" />}
              {finished && '”'}
            </p>
          )}
        </div>

        {/* matched items */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {matched.map((item, i) => (
            <div
              key={item.id}
              className={`flex flex-col items-center rounded-[1.1rem] bg-white px-2 pb-2 pt-2 ring-1 ring-black/[0.05] shadow-[0_12px_24px_-18px_rgba(23,24,26,0.45)] transition-all duration-300 ${
                finished ? 'animate-rise opacity-100' : 'opacity-35'
              }`}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-[0.85rem] bg-gradient-to-br ${item.tint} ring-1 ring-black/5`}>
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  emoji={item.emoji}
                  badgeClassName={item.badge}
                  className="h-9 w-9 rounded-[0.7rem]"
                  emojiClassName="text-xl"
                />
              </div>
              <p className="mt-1.5 max-w-full truncate text-[10.5px] font-bold text-neutral-800">{item.name}</p>
              <p className="text-[10.5px] font-bold text-neutral-600">{formatINR(item.price)}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onAdd(MATCHED_IDS, '3 items added to your bag')}
          className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[13.5px] font-bold text-white shadow-[0_22px_40px_-16px_rgba(16,185,129,0.95)] transition active:scale-[0.98]"
        >
          <Sparkles className="h-[18px] w-[18px]" />
          Add all 3 to Bag
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[12px] font-extrabold">{formatINR(total)}</span>
        </button>
      </div>
    </Sheet>
  )
}
