import { House, LayoutGrid, ShoppingBag, Sparkles, UserRound } from 'lucide-react'

function NavButton({ active, label, icon: Icon, badge, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} ${badge === 1 ? 'item' : 'items'} in bag` : label}
      aria-current={active ? 'page' : undefined}
      className="relative flex h-[60px] w-[58px] flex-col items-center justify-center gap-0.5"
    >
      <span className="relative">
        <Icon
          className={`h-[21px] w-[21px] transition-colors ${active ? 'text-accent' : 'text-neutral-400'}`}
          strokeWidth={active ? 2.6 : 2}
        />
        {badge > 0 && (
          <span
            key={badge}
            className="animate-pop absolute -right-3 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-accent px-1 text-[9.5px] font-extrabold text-white ring-2 ring-white"
          >
            {badge}
          </span>
        )}
      </span>
      <span className={`text-[9.5px] font-bold tracking-tight ${active ? 'text-accent' : 'text-neutral-400'}`}>
        {label}
      </span>
      {active && <span className="absolute bottom-[7px] h-1 w-1 rounded-full bg-accent" />}
    </button>
  )
}

export default function BottomNav({ tab, count, onTab, onAi }) {
  return (
    <nav
      aria-label="Main navigation"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-3"
    >
      <div className="pointer-events-auto relative mx-auto flex h-[60px] w-[375px] items-center justify-between rounded-full bg-white/85 px-6 ring-1 ring-white/80 shadow-[0_18px_40px_-14px_rgba(23,24,26,0.35),0_6px_18px_-6px_rgba(91,77,245,0.22)] backdrop-blur-xl">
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

        {/* center elevated AI Search orb */}
        <div className="relative flex w-[62px] shrink-0 justify-center">
          <button
            type="button"
            onClick={onAi}
            aria-label="AI Search"
            className="absolute -top-[30px] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-white to-indigo-50 text-accent ring-2 ring-accent/30 shadow-[0_16px_28px_-8px_rgba(91,77,245,0.65),0_4px_10px_-4px_rgba(23,24,26,0.2)] transition hover:scale-105 active:scale-95"
          >
            <Sparkles className="h-6 w-6 fill-accent/25" />
          </button>
          <span className="text-[9.5px] font-bold tracking-tight text-neutral-400">AI</span>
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
