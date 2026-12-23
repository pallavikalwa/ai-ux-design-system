import { ArrowLeft, ChevronRight, MessageCircle, Mic, ScanLine, Sparkles } from 'lucide-react'

const MODES = [
  {
    id: 'assistant',
    title: 'AI Chat',
    desc: 'Ask for a recipe and get a ready bundle',
    meta: 'Paneer Butter Masala for 2 · ₹305',
    icon: MessageCircle,
    tone: 'accent',
  },
  {
    id: 'mic',
    title: 'Mic Voice Search',
    desc: 'Say what you need and add it in one tap',
    meta: '“Add milk, brown bread, and eggs”',
    icon: Mic,
    tone: 'accent',
  },
  {
    id: 'camera',
    title: 'Camera Scan',
    desc: 'Point at a product to detect and add it',
    meta: 'Instant Coffee Jar · ₹185',
    icon: ScanLine,
    tone: 'emerald',
  },
]

export default function AiHubStage({ onBack, onOpenMode }) {
  return (
    <div className="animate-slide-in-right absolute inset-0 z-40 flex flex-col bg-canvas">
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-8 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-700 ring-1 ring-black/5 shadow-[0_10px_20px_-14px_rgba(23,24,26,0.5)] transition active:scale-90"
          >
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
          <div className="text-center">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-accent">QuickAI hub</p>
            <h2 className="text-[18px] font-extrabold leading-tight tracking-tight text-neutral-900">AI Search</h2>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-accent ring-1 ring-accent/20">
            <Sparkles className="h-[18px] w-[18px]" />
          </span>
        </div>

        {/* hero card */}
        <section className="relative mt-4 overflow-hidden rounded-[1.9rem] bg-gradient-to-br from-accent to-accent-dark p-5 text-white shadow-[0_26px_48px_-24px_rgba(91,77,245,0.95)]">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-indigo-300/30 blur-2xl" />
          <div className="relative pr-16">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-indigo-100">3 quick modes</p>
            <h3 className="mt-1 text-[21px] font-extrabold leading-[1.15] tracking-tight">
              Shop by voice, scan or chat.
            </h3>
            <p className="mt-1.5 text-[11.5px] font-medium leading-relaxed text-indigo-100/90">
              Tell QuickAI what you need. It finds the items and adds them to your bag.
            </p>
          </div>
          <div
            className="absolute right-5 top-6 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur"
            style={{ animation: 'float 4.4s ease-in-out infinite' }}
          >
            <Sparkles className="h-7 w-7 fill-white/30" />
          </div>
        </section>

        {/* 3 quick modes */}
        <div className="mt-4 space-y-2.5">
          {MODES.map((mode, i) => {
            const Icon = mode.icon
            const emerald = mode.tone === 'emerald'
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onOpenMode(mode.id)}
                className="animate-rise flex w-full items-center gap-3 rounded-[1.5rem] bg-white p-3.5 text-left ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)] transition hover:-translate-y-0.5 active:scale-[0.98]"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.1rem] ${
                    emerald
                      ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15'
                      : 'bg-accent/10 text-accent ring-1 ring-accent/15'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-extrabold text-neutral-900">{mode.title}</span>
                  <span className="mt-0.5 block text-[11px] font-medium text-neutral-500">{mode.desc}</span>
                  <span
                    className={`mt-1.5 inline-block max-w-full truncate rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      emerald ? 'bg-emerald-50 text-emerald-700' : 'bg-accent/10 text-accent'
                    }`}
                  >
                    {mode.meta}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-neutral-300" />
              </button>
            )
          })}
        </div>

        <p className="mt-5 text-center text-[10px] font-medium text-neutral-400">
          QuickAI uses your bag and past orders to suggest bundles.
        </p>
      </div>
    </div>
  )
}
