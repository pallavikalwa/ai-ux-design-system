import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles } from 'lucide-react'
import Sheet from './Sheet'
import ProductImage from './ProductImage'
import AiAvatar from './AiAvatar'
import { ITEMS_BY_ID, formatINR } from '../data/items'

const BUNDLE_DEFS = [
  {
    key: 'recipe',
    label: 'Paneer Butter Masala · Serves 2',
    prompt: 'Ingredients for Paneer Butter Masala for 2',
    reply: 'Here is a local demo bundle for Paneer Butter Masala for 2.',
    ids: ['paneer', 'tomatoes', 'onions', 'rice'],
    match: /paneer|masala|ingredient|recipe|dinner|cook|bundle/i,
  },
  {
    key: 'party',
    label: 'Party Pack · Serves 6',
    prompt: 'Items for a small party',
    reply: 'Here is a local demo snack bundle for guests.',
    ids: ['chips', 'chocolate', 'almonds', 'electrolyte'],
    match: /party|guest|friend|birthday|snack/i,
  },
]

const BUNDLES = Object.fromEntries(
  BUNDLE_DEFS.map((def) => {
    const items = def.ids.map((id) => ITEMS_BY_ID[id]).filter(Boolean)
    return [
      def.key,
      {
        ...def,
        items,
        total: items.reduce((sum, item) => sum + item.price, 0),
      },
    ]
  }),
)

const GREETING = {
  id: 'greeting',
  role: 'assistant',
  text: 'Offline Demo Mode: choose a fixture prompt below to preview how QuickAI suggests confirmable bundles using demo catalog prices.',
}

export default function AssistantModal({ onClose, onAdd }) {
  const [messages, setMessages] = useState([GREETING])
  const [typing, setTyping] = useState(false)
  const [shown, setShown] = useState({})
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const pushMessage = (message) => {
    setMessages((prev) => [...prev, { ...message, id: `${message.role}-${Date.now()}-${Math.random()}` }])
  }

  const replyWithBundle = (key) => {
    setTyping(true)
    timers.current.push(
      setTimeout(() => {
        setTyping(false)
        setShown((prev) => ({ ...prev, [key]: true }))
        pushMessage({ role: 'assistant', text: BUNDLES[key].reply, bundleKey: key })
      }, 450),
    )
  }

  const askForBundle = (key) => {
    if (typing || shown[key]) return
    pushMessage({ role: 'user', text: BUNDLES[key].prompt })
    replyWithBundle(key)
  }

  const handleSend = (event) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || typing) return
    setInput('')
    pushMessage({ role: 'user', text })

    const matched = BUNDLE_DEFS.find((def) => def.match.test(text) && !shown[def.key])
    if (matched) {
      replyWithBundle(matched.key)
      return
    }

    setTyping(true)
    timers.current.push(
      setTimeout(() => {
        setTyping(false)
        pushMessage({
          role: 'assistant',
          text: 'Live AI is disabled. In Offline Demo Mode, try “Paneer Butter Masala for 2” or “Items for a small party” to preview demo catalog fixtures.',
        })
      }, 400),
    )
  }

  const quickPrompts = BUNDLE_DEFS.filter((def) => !shown[def.key])

  return (
    <Sheet
      title="Offline Demo Chat"
      subtitle="Local fixtures only · Live AI disabled"
      onClose={onClose}
      heightClass="h-[80dvh]"
      headerIcon={<AiAvatar className="h-10 w-10" />}
    >
      <div ref={scrollRef} className="ai-surface no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((message) => {
          const isUser = message.role === 'user'
          const bundle = message.bundleKey ? BUNDLES[message.bundleKey] : null
          return (
            <div
              key={message.id}
              className={`animate-rise flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && <AiAvatar className="h-7 w-7" iconClassName="h-3.5 w-3.5" />}
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed ${
                  isUser
                    ? 'rounded-br-md bg-[var(--color-ai-indigo)] text-[var(--color-white)]'
                    : 'rounded-bl-md border border-[var(--color-border)] bg-[var(--color-white)] text-[var(--color-text-primary)]'
                }`}
              >
                <p>{message.text}</p>

                {bundle && (
                  <div className="mt-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-ai-indigo)]">
                      {bundle.label}
                    </p>
                    <div className="mt-2 space-y-2">
                      {bundle.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-2.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-white)] p-1 ring-1 ring-[var(--color-border)]">
                            <ProductImage
                              src={item.image}
                              alt={item.name}
                              emoji={item.emoji}
                              badgeClassName={item.badge}
                              className="h-full w-full rounded-lg"
                              emojiClassName="text-base"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-semibold text-[var(--color-text-primary)]">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[var(--color-text-secondary)]">{item.unit}</p>
                          </div>
                          <span className="text-[13px] font-bold tabular-nums text-[var(--color-text-primary)]">
                            {formatINR(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-dashed border-[var(--color-border)] pt-2.5">
                      <span className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                        Demo catalog total
                      </span>
                      <span className="text-[16px] font-bold tabular-nums text-[var(--color-text-primary)]">
                        {formatINR(bundle.total)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdd(bundle.ids, `${bundle.label} added to your bag`)}
                      className="btn-emerald mt-3 flex h-12 w-full items-center justify-center gap-2 text-[14px] font-semibold active:scale-[0.98]"
                    >
                      <Sparkles className="h-4 w-4" />
                      Confirm &amp; Add Bundle
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {typing && (
          <div className="flex items-end gap-2">
            <AiAvatar className="h-7 w-7" iconClassName="h-3.5 w-3.5" />
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-[var(--color-border)] bg-[var(--color-white)] px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="animate-typing h-1.5 w-1.5 rounded-full bg-[var(--color-ai-indigo)]"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {quickPrompts.length > 0 && (
        <div className="space-y-2 border-t border-[var(--color-border)] bg-[var(--color-white)] px-4 pt-3">
          {quickPrompts.map((def) => (
            <button
              key={def.key}
              type="button"
              onClick={() => askForBundle(def.key)}
              disabled={typing}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-[var(--color-ai-indigo)]/25 bg-[var(--color-ai-lavender)] px-3.5 py-2 text-left text-[13px] font-semibold text-[var(--color-ai-indigo)] transition hover:border-[var(--color-ai-indigo)]/50 active:scale-[0.99] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{def.prompt}</span>
              <span className="shrink-0 rounded-full bg-[var(--color-white)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--color-ai-indigo)]">
                {formatINR(BUNDLES[def.key].total)}
              </span>
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 bg-[var(--color-white)] px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Try a demo prompt (e.g. paneer masala)…"
          aria-label="Message Offline Demo assistant"
          className="h-12 min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)] px-4 text-[14px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!input.trim() || typing}
          className="btn-ai flex h-12 w-12 shrink-0 items-center justify-center active:scale-95 disabled:opacity-40"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>
    </Sheet>
  )
}
