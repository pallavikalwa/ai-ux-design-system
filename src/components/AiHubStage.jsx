import { ArrowLeft, ChevronRight, Info, MessageCircle, Mic, ScanLine, Sparkles } from 'lucide-react'

const MODES = [
  {
    id: 'assistant',
    title: 'Sample Recipe Chat (Offline Demo)',
    desc: 'Preview deterministic local bundle suggestions',
    meta: 'Paneer Butter Masala · 4 demo items',
    icon: MessageCircle,
  },
  {
    id: 'mic',
    title: 'Voice Preview (Offline Demo)',
    desc: 'Preview simulated transcript matching without mic access',
    meta: '“Add milk, brown bread, and eggs”',
    icon: Mic,
  },
  {
    id: 'camera',
    title: 'Scan Preview (Offline Demo)',
    desc: 'Preview simulated item detection without camera access',
    meta: 'Instant Coffee Jar · demo fixture',
    icon: ScanLine,
  },
]

export default function AiHubStage({ onBack, onOpenMode }) {
  return (
    <div className="ai-surface animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] transition active:scale-95 lg:hidden"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-ai-indigo)]">
              QuickAI Assistant
            </p>
            <h1 className="font-[var(--font-manrope)] text-[22px] font-bold leading-tight tracking-tight text-[var(--color-text-primary)]">
              AI Shopping Hub
            </h1>
          </div>
        </div>
        <span className="rounded-full border border-[var(--color-ai-indigo)]/25 bg-[var(--color-white)] px-3 py-1 text-[11px] font-bold text-[var(--color-ai-indigo)]">
          Offline Demo
        </span>
      </header>

      <main className="mx-auto max-w-[960px] px-4 pb-28 pt-5 lg:px-8 lg:pb-12">
        <div
          role="note"
          className="mb-4 flex items-start gap-3 rounded-2xl border border-[var(--color-warning)]/30 bg-[var(--color-white)] p-4"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warning)]" strokeWidth={2} />
          <div className="min-w-0 text-[13px] leading-relaxed text-[var(--color-text-primary)]">
            <p className="font-semibold">Live AI &amp; Sample Input are currently disabled</p>
            <p className="mt-0.5 text-[var(--color-text-secondary)]">
              Provider billing protection and atomic quota limits are pending Batch A verification.
              Previews below use labeled local Offline Demo fixtures only.
            </p>
          </div>
        </div>

        <section className="rounded-2xl bg-[var(--color-ai-indigo)] p-6 text-[var(--color-white)] shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-[560px]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                Offline Demo Mode
              </p>
              <h2 className="mt-1 font-[var(--font-manrope)] text-[24px] font-bold leading-tight">
                Preview voice, scan, and chat flows safely.
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/90">
                No microphone, camera, or external API calls are made in Offline Demo Mode.
                All suggested items require your confirmation before modifying the cart.
              </p>
            </div>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Sparkles className="h-7 w-7" strokeWidth={2} />
            </span>
          </div>
        </section>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {MODES.map((mode) => {
            const Icon = mode.icon
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onOpenMode(mode.id)}
                className="bento-card flex flex-col items-start gap-3 p-4 text-left transition hover:border-[var(--color-ai-indigo)]/40 hover:shadow-md active:scale-[0.99]"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-ai-lavender)] text-[var(--color-ai-indigo)]">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[var(--color-text-secondary)]" />
                </div>
                <div>
                  <span className="block text-[15px] font-bold text-[var(--color-text-primary)]">
                    {mode.title}
                  </span>
                  <span className="mt-1 block text-[13px] text-[var(--color-text-secondary)]">
                    {mode.desc}
                  </span>
                </div>
                <span className="mt-auto inline-block rounded-full bg-[var(--color-ai-lavender)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ai-indigo)]">
                  {mode.meta}
                </span>
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
