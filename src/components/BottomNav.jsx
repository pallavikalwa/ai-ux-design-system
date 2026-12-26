import { House, LayoutGrid, ShoppingBag, Sparkles, UserRound } from 'lucide-react'
import BrandedBag from './BrandedBag'

function MobileNavButton({ active, label, icon: Icon, badge, onClick, isAi = false }) {
  const activeColor = isAi
    ? 'text-[var(--color-ai-indigo)]'
    : 'text-[var(--color-emerald)]'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} ${badge === 1 ? 'item' : 'items'} in bag` : label}
      aria-current={active ? 'page' : undefined}
      className="relative flex min-h-[56px] min-w-[44px] flex-1 flex-col items-center justify-center gap-0.5 px-1 transition"
    >
      <span className="relative flex h-7 w-7 items-center justify-center">
        <Icon
          className={`h-6 w-6 transition-colors ${
            active ? activeColor : 'text-[var(--color-text-secondary)]'
          }`}
          strokeWidth={active ? 2.4 : 2}
        />
        {badge > 0 && (
          <span
            key={badge}
            className="animate-pop absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-emerald)] px-1 text-[10px] font-bold tabular-nums text-[var(--color-white)] ring-2 ring-[var(--color-white)]"
          >
            {badge}
          </span>
        )}
      </span>
      <span
        className={`text-[11px] font-semibold tracking-tight ${
          active ? activeColor : 'text-[var(--color-text-secondary)]'
        }`}
      >
        {label}
      </span>
      {active && (
        <span
          className={`absolute bottom-1 h-1 w-5 rounded-full ${
            isAi ? 'bg-[var(--color-ai-indigo)]' : 'bg-[var(--color-emerald)]'
          }`}
        />
      )}
    </button>
  )
}

function DesktopNavButton({ active, label, icon: Icon, badge, onClick, isAi = false }) {
  const activeClasses = isAi
    ? 'bg-[var(--color-ai-lavender)] text-[var(--color-ai-indigo)] border-[var(--color-ai-indigo)]/25'
    : 'bg-[var(--color-fresh-mint)] text-[var(--color-deep-forest)] border-[var(--color-emerald)]/25'
  const idleClasses =
    'border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-warm-ivory)] hover:text-[var(--color-text-primary)]'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} ${badge === 1 ? 'item' : 'items'} in bag` : label}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3.5 text-left text-[14px] font-semibold transition ${
        active ? activeClasses : idleClasses
      }`}
    >
      <Icon
        className={`h-5 w-5 shrink-0 ${
          isAi
            ? 'text-[var(--color-ai-indigo)]'
            : active
              ? 'text-[var(--color-emerald)]'
              : 'text-[var(--color-text-secondary)]'
        }`}
        strokeWidth={2}
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge > 0 && (
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-emerald)] px-2 text-[12px] font-bold tabular-nums text-[var(--color-white)]">
          {badge}
        </span>
      )}
    </button>
  )
}

export default function BottomNav({ tab, count, onTab, onAi, aiActive = false }) {
  return (
    <>
      {/* Mobile & Tablet bottom navigation */}
      <nav
        aria-label="Main navigation"
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--color-border)] bg-[var(--color-white)]/95 backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto flex h-[64px] w-full max-w-[640px] items-center justify-between px-1">
          <MobileNavButton
            active={!aiActive && tab === 'home'}
            label="Home"
            icon={House}
            onClick={() => onTab('home')}
          />
          <MobileNavButton
            active={!aiActive && tab === 'category'}
            label="Categories"
            icon={LayoutGrid}
            onClick={() => onTab('category')}
          />

          {/* Center Ask QuickAI button (AI indigo per DESIGN_SYSTEM.md) */}
          <div className="flex min-w-[56px] shrink-0 flex-col items-center justify-center gap-0.5">
            <button
              type="button"
              onClick={onAi}
              aria-label="Ask QuickAI"
              aria-current={aiActive ? 'page' : undefined}
              className="btn-ai flex h-11 w-11 items-center justify-center rounded-full shadow-sm active:scale-95"
            >
              <Sparkles className="h-5 w-5" strokeWidth={2} />
            </button>
            <span
              className={`text-[10px] font-semibold leading-none ${
                aiActive
                  ? 'text-[var(--color-ai-indigo)]'
                  : 'text-[var(--color-text-secondary)]'
              }`}
            >
              AI
            </span>
          </div>

          <MobileNavButton
            active={!aiActive && tab === 'cart'}
            label="Cart"
            icon={ShoppingBag}
            badge={count}
            onClick={() => onTab('cart')}
          />
          <MobileNavButton
            active={!aiActive && tab === 'profile'}
            label="Profile"
            icon={UserRound}
            onClick={() => onTab('profile')}
          />
        </div>
      </nav>

      {/* Desktop sidebar navigation (1024px+) */}
      <aside
        aria-label="Desktop navigation"
        className="hidden shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-white)] lg:flex lg:w-[236px]"
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--color-border)] px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-warm-oat)]/60 p-1">
            <BrandedBag alt="QuickAI" className="h-full w-full" />
          </div>
          <div className="min-w-0">
            <p className="font-[var(--font-manrope)] text-[18px] font-extrabold leading-tight tracking-tight text-[var(--color-deep-forest)]">
              QuickAI
            </p>
            <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
              Demo commerce
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-3">
          <DesktopNavButton
            active={!aiActive && tab === 'home'}
            label="Home"
            icon={House}
            onClick={() => onTab('home')}
          />
          <DesktopNavButton
            active={!aiActive && tab === 'category'}
            label="Categories"
            icon={LayoutGrid}
            onClick={() => onTab('category')}
          />
          <DesktopNavButton
            active={aiActive}
            label="Ask QuickAI"
            icon={Sparkles}
            isAi
            onClick={onAi}
          />
          <DesktopNavButton
            active={!aiActive && tab === 'cart'}
            label="Smart Cart"
            icon={ShoppingBag}
            badge={count}
            onClick={() => onTab('cart')}
          />
          <DesktopNavButton
            active={!aiActive && tab === 'profile'}
            label="Profile"
            icon={UserRound}
            onClick={() => onTab('profile')}
          />
        </nav>

        <div className="border-t border-[var(--color-border)] p-4">
          <div className="ai-surface rounded-xl border border-[var(--color-ai-indigo)]/15 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-ai-indigo)]">
              Local shopping
            </p>
            <p className="mt-1 text-[12px] leading-snug text-[var(--color-text-secondary)]">
              Live AI and Sample Input are disabled. Offline Demo works locally.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
