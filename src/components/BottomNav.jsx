import { House, LayoutGrid, ShoppingBag, Sparkles, UserRound } from 'lucide-react'

function NavButton({ active, label, icon: Icon, badge, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} ${badge === 1 ? 'item' : 'items'} in bag` : label}
      aria-current={active ? 'page' : undefined}
      className="relative flex h-[62px] flex-1 flex-col items-center justify-center gap-0.5"
    >
      <span className="relative">
        <Icon
          className={`h-[21px] w-[21px] transition-colors ${active ? 'text-emerald-600' : 'text-stone-600'}`}
          strokeWidth={active ? 2.6 : 2}
        />
        {badge > 0 && (
          <span
            key={badge}
            className="animate-pop absolute -right-3 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[9.5px] font-extrabold text-white ring-2 ring-white"
          >
            {badge}
          </span>
        )}
      </span>
      <span className={`text-[9.5px] font-bold tracking-tight ${active ? 'text-emerald-700' : 'text-stone-600'}`}>
        {label}
      </span>
      {active && <span className="absolute bottom-[5px] h-1 w-1 rounded-full bg-emerald-500" />}
    </button>
  )
}

export default function BottomNav({ tab, count, onTab, onAi }) {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200/60 bg-white/75 shadow-[0_-10px_30px_-18px_rgba(23,24,26,0.35)] backdrop-blur-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="relative mx-auto flex h-[62px] w-full max-w-[375px] items-center justify-between px-1.5">
        <NavButton
          active={tab === 'home'}
          label="Home"
          icon={House}
          onClick={() => onTab('home')}
        />
        <NavButton
          active={tab === 'category'}
          label="Category"
          icon={LayoutGrid}
          onClick={() => onTab('category')}
        />

        {/* center AI Search button */}
        <div className="relative flex w-[60px] shrink-0 flex-col items-center justify-center gap-0.5">
          <button
            type="button"
            onClick={onAi}
            aria-label="AI Search"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_10px_18px_-8px_rgba(16,185,129,0.8)] transition hover:scale-105 active:scale-95"
          >
            <Sparkles className="h-[18px] w-[18px] fill-white/25" />
          </button>
          <span className="text-[9.5px] font-bold tracking-tight text-stone-600">AI</span>
        </div>

        <NavButton
          active={tab === 'cart'}
          label="Cart"
          icon={ShoppingBag}
          badge={count}
          onClick={() => onTab('cart')}
        />
        <NavButton
          active={tab === 'profile'}
          label="Profile"
          icon={UserRound}
          onClick={() => onTab('profile')}
        />
      </div>
    </nav>
  )
}
