import {
  Banknote,
  Bell,
  Briefcase,
  ChevronRight,
  CreditCard,
  Heart,
  House,
  MapPin,
  MessageSquareText,
  ReceiptText,
  Settings,
  Sparkles,
  Tag,
  Wallet,
} from 'lucide-react'
import UserAvatar from './UserAvatar'
import { formatINR } from '../data/items'

const PAST_ORDERS = [
  { id: 'QK-482913', date: '18 Dec 2026', items: 6, amount: 486 },
  { id: 'QK-471205', date: '11 Dec 2026', items: 4, amount: 219 },
  { id: 'QK-460877', date: '3 Dec 2026', items: 3, amount: 64 },
]

const ADDRESSES = [
  { label: 'HOME', icon: House, text: '1122 block, hyderabad, 3rd floor', chip: 'Default' },
  { label: 'WORK', icon: Briefcase, text: 'Office park, gachibowli, 2nd floor' },
]

const PAYMENTS = [
  { label: 'UPI', icon: Wallet, text: 'pallavi@okhdfc', chip: 'Default' },
  { label: 'Visa •••• 4821', icon: CreditCard, text: 'Expires 08/29' },
  { label: 'Cash on Delivery', icon: Banknote, text: 'Pay at your door' },
]

function Section({ title, icon: Icon, children }) {
  return (
    <section className="mt-3 rounded-[1.6rem] bg-white p-4 ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)]">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-[0.75rem] bg-accent/10 text-accent">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-[12.5px] font-extrabold tracking-tight text-neutral-900">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function ToggleRow({ label, desc, icon: Icon, checked, onChange }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-accent/10 text-accent">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-bold leading-tight text-neutral-900">{label}</p>
        <p className="mt-0.5 text-[10.5px] font-medium text-neutral-400">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${
          checked ? 'bg-accent' : 'bg-neutral-200'
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

export default function ProfileStage({ order, settings, onToggleSetting, wishlistCount = 0, onOpenWishlist }) {
  return (
    <div className="relative h-full w-full">
      <div className="no-scrollbar h-[812px] w-[375px] overflow-y-auto bg-canvas">
        <header className="sticky top-0 z-30 border-b border-white/70 bg-white/75 px-4 pb-3 pt-3.5 backdrop-blur-xl">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-600">Your account</p>
          <h2 className="text-[20px] font-extrabold leading-tight tracking-tight text-neutral-900">Profile</h2>
        </header>

        <main className="px-4 pb-32 pt-3.5">
          {/* user card */}
          <section className="relative overflow-hidden rounded-[1.9rem] bg-gradient-to-br from-emerald-500 to-emerald-700 p-4 text-white shadow-[0_26px_48px_-24px_rgba(16,185,129,0.95)]">
            <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-emerald-300/30 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <div className="rounded-full ring-2 ring-white/80 shadow-[0_12px_22px_-10px_rgba(6,60,44,0.6)]">
                <UserAvatar className="h-14 w-14" textClassName="text-[20px]" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[18px] font-extrabold leading-tight tracking-tight">Pallavi</h3>
                <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-50/90">
                  +91 98480 22110 · pallavi@quickai.in
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                  <Sparkles className="h-2.5 w-2.5" />
                  QuickAI member
                </span>
              </div>
            </div>
          </section>

          {/* wishlist shortcut */}
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Your Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
            className="mt-3 flex w-full items-center gap-3 rounded-[1.6rem] bg-white p-4 text-left ring-1 ring-black/[0.04] shadow-[0_18px_36px_-24px_rgba(23,24,26,0.5)] transition hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[0.9rem] bg-rose-50 text-rose-500 ring-1 ring-rose-500/15">
              <Heart className="h-[18px] w-[18px] fill-rose-500" />
              {wishlistCount > 0 && (
                <span
                  key={wishlistCount}
                  className="animate-pop absolute -right-1.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-extrabold text-white ring-2 ring-white"
                >
                  {wishlistCount}
                </span>
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-extrabold tracking-tight text-neutral-900">Your Wishlist</span>
              <span className="mt-0.5 block text-[10.5px] font-medium text-neutral-400">
                {wishlistCount === 0
                  ? 'No saved items yet · tap a heart to save'
                  : `${wishlistCount} saved ${wishlistCount === 1 ? 'item' : 'items'} · move to bag in one tap`}
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-300" />
          </button>

          {/* saved addresses */}
          <Section title="Saved Addresses" icon={MapPin}>
            <div className="mt-2.5 space-y-2">
              {ADDRESSES.map((address) => {
                const Icon = address.icon
                return (
                  <div key={address.label} className="flex items-center gap-2.5 rounded-2xl bg-[#F7F5F2] p-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-white text-emerald-600 ring-1 ring-black/5">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-800">
                          {address.label}
                        </p>
                        {address.chip && (
                          <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/15">
                            {address.chip}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-neutral-500">{address.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          {/* order history */}
          <Section title="Order History" icon={ReceiptText}>
            <div className="mt-1 divide-y divide-dashed divide-neutral-200">
              {order && (
                <div className="flex items-center gap-2.5 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-emerald-50 text-lg ring-1 ring-emerald-500/10">
                    🛍️
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-neutral-900">Order {order.id}</p>
                    <p className="text-[10.5px] font-medium text-neutral-400">
                      Just now · {order.lines.reduce((sum, line) => sum + line.qty, 0)} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-extrabold tabular-nums text-neutral-900">
                      {formatINR(order.bill.total)}
                    </p>
                    <span className="mt-0.5 inline-block rounded-full bg-accent/10 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-accent">
                      New
                    </span>
                  </div>
                </div>
              )}
              {PAST_ORDERS.map((past) => (
                <div key={past.id} className="flex items-center gap-2.5 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-[#F7F5F2] text-lg ring-1 ring-black/5">
                    🛍️
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-neutral-900">Order {past.id}</p>
                    <p className="text-[10.5px] font-medium text-neutral-400">
                      {past.date} · {past.items} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-extrabold tabular-nums text-neutral-900">
                      {formatINR(past.amount)}
                    </p>
                    <span className="mt-0.5 inline-block rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/15">
                      Delivered
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* payment methods */}
          <Section title="Payment Methods" icon={CreditCard}>
            <div className="mt-2.5 space-y-2">
              {PAYMENTS.map((payment) => {
                const Icon = payment.icon
                return (
                  <div key={payment.label} className="flex items-center gap-2.5 rounded-2xl bg-[#F7F5F2] p-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.8rem] bg-white text-accent ring-1 ring-black/5">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12px] font-bold text-neutral-900">{payment.label}</p>
                        {payment.chip && (
                          <span className="rounded-full bg-accent/10 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-accent">
                            {payment.chip}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] font-medium text-neutral-400">{payment.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          {/* settings */}
          <Section title="Settings" icon={Settings}>
            <div className="mt-1 divide-y divide-dashed divide-neutral-200">
              <ToggleRow
                label="Order updates on WhatsApp"
                desc="Packing and delivery alerts"
                icon={MessageSquareText}
                checked={settings.whatsapp}
                onChange={() => onToggleSetting('whatsapp')}
              />
              <ToggleRow
                label="Push notifications"
                desc="Offers and new arrivals"
                icon={Bell}
                checked={settings.push}
                onChange={() => onToggleSetting('push')}
              />
              <ToggleRow
                label="Smart savings alerts"
                desc="When a bigger saving unlocks"
                icon={Tag}
                checked={settings.savings}
                onChange={() => onToggleSetting('savings')}
              />
            </div>
          </Section>

          <p className="mt-6 text-center text-[10.5px] font-medium text-neutral-400">
            QuickAI v1.0 · Made for Hyderabad
          </p>
        </main>
      </div>
    </div>
  )
}
