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
    reply: 'Here is everything you need for Paneer Butter Masala for 2 🍛',
    ids: ['paneer', 'tomatoes', 'onions', 'rice'],
    match: /paneer|masala|ingredient|recipe|dinner|cook|bundle/i,
  },
  {
    key: 'party',
    label: 'Party Pack · Serves 6',
    prompt: 'Record items for a party',
    reply: 'Party pack ready! 🎉 Snacks, almonds and a cold drink for your guests.',
    ids: ['chips', 'chocolate', 'almonds', 'electrolyte'],
    match: /party|guest|friend|birthday|record|snack/i,
  },
]

const BUNDLES = Object.fromEntries(
  BUNDLE_DEFS.map((def) => {
    const items = def.ids.map((id) => ITEMS_BY_ID[id])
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
  text: "Hi Pallavi! 👋 Tell me what you're cooking and I'll build your grocery bundle.",
}

export default function AssistantModal({ onClose, onAdd }) {
  const [messages, setMessages] = useState([GREETING])
  const [typing, setTyping] = useState(false)
  const [shown, setShown] = useState({})
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const timers = useRef([])

  useEffect(() => {
    return () => timers.current.forEach(clearTimeout)
  }, [])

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
      }, 900),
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
          text: "Tell me a dish like “Paneer Butter Masala for 2” or a plan like “Record items for a party”, and I'll build a bundle with live prices.",
        })
      }, 850),
    )
  }

  const quickPrompts = BUNDLE_DEFS.filter((def) => !shown[def.key])

  return (
    <Sheet
      title="AI Chat"
      subtitle="Online · replies in seconds"
      onClose={onClose}
      heightClass="h-[80%]"
      headerIcon={<AiAvatar className="h-9 w-9" />}
    >
      <div ref={scrollRef} className="no-scrollbar flex-1 space-y-3 overflow-y-auto paper-bg px-4 py-3">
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
                className={`max-w-[84%] rounded-[1.2rem] px-3.5 py-2.5 text-[12.5px] font-medium leading-relaxed ${
                  isUser
                    ? 'rounded-br-md bg-accent text-white shadow-[0_14px_24px_-14px_rgba(16,185,129,0.95)]'
                    : 'rounded-bl-md bg-white text-neutral-800 ring-1 ring-black/[0.04] shadow-[0_14px_28px_-20px_rgba(23,24,26,0.45)]'
                }`}
              >
                <p>{message.text}</p>

                {bundle && (
                  <div className="mt-2.5 w-[248px] max-w-full rounded-[1.3rem] bg-[#F7F5F2] p-3 ring-1 ring-black/[0.05]">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                      {bundle.label}
                    </p>
                    <div className="mt-2 space-y-2">
                      {bundle.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-2.5">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] bg-gradient-to-br ${item.tint} ring-1 ring-black/5`}
                          >
                            <ProductImage
                              src={item.image}
                              alt={item.name}
                              emoji={item.emoji}
                              badgeClassName={item.badge}
                              className="h-7 w-7 rounded-md"
                              emojiClassName="text-base"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11.5px] font-bold leading-tight text-neutral-900">
                              {item.name}
                            </p>
                            <p className="text-[10px] font-medium text-stone-600">{item.unit}</p>
                          </div>
                          <span className="text-[11.5px] font-extrabold text-neutral-900">
                            {formatINR(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-neutral-300 pt-2.5">
                      <span className="text-[11px] font-semibold text-neutral-500">Bundle total</span>
                      <span className="text-[15px] font-extrabold text-neutral-900">
                        {formatINR(bundle.total)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdd(bundle.ids, `${bundle.label} added to your bag`)}
                      className="mt-2.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-accent-dark text-[12.5px] font-bold text-white shadow-[0_16px_28px_-14px_rgba(16,185,129,0.95)] transition active:scale-[0.97]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Add Bundle to Cart
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-extrabold">
                        {formatINR(bundle.total)}
                      </span>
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
            <div className="flex items-center gap-1 rounded-[1.2rem] rounded-bl-md bg-white px-4 py-3 ring-1 ring-black/[0.04]">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="animate-typing h-1.5 w-1.5 rounded-full bg-neutral-400"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {quickPrompts.length > 0 && (
        <div className="space-y-2 border-t border-black/[0.04] bg-white px-4 pt-3">
          {quickPrompts.map((def) => (
            <button
              key={def.key}
              type="button"
              onClick={() => askForBundle(def.key)}
              disabled={typing}
              className="flex w-full items-center gap-2 rounded-full bg-accent/10 px-3.5 py-2.5 text-left text-[11.5px] font-bold text-emerald-700 ring-1 ring-accent/20 transition hover:bg-accent/15 active:scale-[0.98] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{def.prompt}</span>
              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                {formatINR(BUNDLES[def.key].total)}
              </span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSend} className="flex items-center gap-2 bg-white px-4 pb-4 pt-3">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask for a recipe or a product…"
          aria-label="Message QuickAI assistant"
          className="h-11 min-w-0 flex-1 rounded-full bg-[#F7F5F2] px-4 text-[12.5px] font-medium text-neutral-800 outline-none ring-1 ring-black/[0.04] placeholder:text-stone-600 focus:ring-2 focus:ring-accent/40"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!input.trim() || typing}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-dark text-white shadow-[0_14px_24px_-12px_rgba(16,185,129,0.95)] transition active:scale-90 disabled:opacity-40"
        >
          <Send className="h-[17px] w-[17px]" />
        </button>
      </form>
    </Sheet>
  )
}
