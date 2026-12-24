import { useState } from 'react'
import {
  ArrowLeft,
  Banknote,
  Bell,
  Bookmark,
  Briefcase,
  ChevronDown,
  ChevronRight,
  CreditCard,
  EyeOff,
  Heart,
  House,
  LifeBuoy,
  MapPin,
  MessageSquareText,
  Package,
  ReceiptText,
  Settings,
  ShoppingBag,
  Sun,
  Tag,
  Wallet,
} from 'lucide-react'
import UserAvatar from './UserAvatar'
import ProductImage from './ProductImage'
import { ITEMS_BY_ID, formatINR } from '../data/items'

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

const RECIPES = [
  { name: 'Paneer Butter Masala', meta: 'Serves 2 · 4 items', ids: ['paneer', 'tomatoes', 'onions', 'rice'] },
  { name: 'Party Snack Board', meta: 'Serves 6 · 4 items', ids: ['chips', 'chocolate', 'almonds', 'electrolyte'] },
  { name: 'High-Protein Breakfast', meta: 'Serves 1 · 3 items', ids: ['eggs', 'bread', 'proteinbar'] },
]

function Section({ title, icon: Icon, children, id }) {
  return (
    <section id={id} className="bento-card mt-3 scroll-mt-20 rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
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
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-bold leading-tight text-neutral-900">{label}</p>
        <p className="mt-0.5 text-[10.5px] font-medium text-stone-600">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${
          checked ? 'bg-emerald-500' : 'bg-stone-300'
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

function ListRow({ icon: Icon, label, sub, badge, open, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className="flex w-full items-center gap-3 py-3 text-left transition active:opacity-70"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <Icon className="h-[17px] w-[17px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-extrabold tracking-tight text-neutral-900">{label}</span>
        <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600">{sub}</span>
      </span>
      {badge > 0 && (
        <span className="flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold text-white">
          {badge}
        </span>
      )}
      {typeof open === 'boolean' ? (
        <ChevronDown className={`h-4 w-4 shrink-0 text-stone-600 transition-transform ${open ? 'rotate-180' : ''}`} />
      ) : (
        <ChevronRight className="h-4 w-4 shrink-0 text-stone-600" />
      )}
    </button>
  )
}

export default function ProfileStage({ order, settings, onToggleSetting, onToast, wishlistCount = 0, onOpenWishlist }) {
  const [openRow, setOpenRow] = useState(null)
  const hideSensitive = !!settings.hideSensitive
  const orderCount = PAST_ORDERS.length + (order ? 1 : 0)
  const mask = (value) => (hideSensitive ? '₹••••' : value)

  const toggleRow = (key) => setOpenRow((prev) => (prev === key ? null : key))

  const jumpToOrders = () => {
    document.getElementById('profile-orders')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative h-full w-full">
      <div className="no-scrollbar paper-bg h-[812px] w-[375px] overflow-y-auto">
        {/* header with avatar and user name */}
        <header className="glass-header sticky top-0 z-30 px-4 pb-3 pt-3.5">
          <div className="flex items-center gap-3">
            <UserAvatar className="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-700">Your account</p>
              <h2 className="truncate text-[18px] font-extrabold leading-tight tracking-tight text-neutral-900">
                Pallavi
              </h2>
            </div>
            <span className="glass-pill inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 shadow-sm">
              <Package className="h-3 w-3" />
              QuickAI member
            </span>
          </div>
          <p className="mt-1.5 truncate text-[11px] font-medium text-stone-600">
            +91 98480 22110 · pallavi@quickai.in
          </p>
        </header>

        <main className="px-4 pb-24 pt-3.5">
          {/* quick bento tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={jumpToOrders}
              className="bento-card col-span-2 flex items-center gap-3 rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 active:scale-[0.99]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-[0_10px_18px_-8px_rgba(16,185,129,0.85)]">
                <ReceiptText className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-extrabold tracking-tight text-neutral-900">Your Orders</span>
                <span className="mt-0.5 block text-[10.5px] font-medium text-stone-600">
                  {orderCount} orders · live tracking &amp; receipts
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-stone-600" />
            </button>

            <button
              type="button"
              onClick={() => onToast && onToast('QuickAI Wallet · ₹0 balance')}
              className="bento-card rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Wallet className="h-[17px] w-[17px]" />
              </span>
              <span className="mt-2 block text-[11.5px] font-extrabold leading-tight text-neutral-900">
                QuickAI Wallet ₹0
              </span>
              <span className="mt-0.5 block text-[10px] font-medium text-stone-600">No balance yet</span>
            </button>

            <button
              type="button"
              onClick={() => onToast && onToast('Need help? Call +91 98480 22110')}
              className="bento-card rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <LifeBuoy className="h-[17px] w-[17px]" />
              </span>
              <span className="mt-2 block text-[11.5px] font-extrabold leading-tight text-neutral-900">
                Need Help?
              </span>
              <span className="mt-0.5 block text-[10px] font-medium text-stone-600">We reply in minutes</span>
            </button>
          </div>

          {/* account rows */}
          <section className="bento-card mt-3 divide-y divide-dashed divide-stone-200 rounded-2xl px-4">
            <div>
              <ListRow
                icon={MapPin}
                label="Address Book"
                sub={`${ADDRESSES.length} saved addresses`}
                open={openRow === 'address'}
                onClick={() => toggleRow('address')}
              />
              {openRow === 'address' && (
                <div className="animate-rise pb-3">
                  <div className="flex items-center gap-2 pb-2">
                    <button
                      type="button"
                      onClick={() => setOpenRow(null)}
                      aria-label="Back to profile"
                      className="glass-pill flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-stone-600">
                      Address Book
                    </span>
                  </div>
                  <div className="space-y-2">
                  {ADDRESSES.map((address) => {
                    const Icon = address.icon
                    return (
                      <div key={address.label} className="flex items-center gap-2.5 rounded-xl bg-white/70 p-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 ring-1 ring-stone-200/60">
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
                          <p className="mt-0.5 truncate text-[11px] font-medium text-stone-600">{address.text}</p>
                        </div>
                      </div>
                    )
                  })}
                  </div>
                </div>
              )}
            </div>

            <div>
              <ListRow
                icon={Bookmark}
                label="Bookmarked Recipes"
                sub={`${RECIPES.length} recipes ready to cook`}
                open={openRow === 'recipes'}
                onClick={() => toggleRow('recipes')}
              />
              {openRow === 'recipes' && (
                <div className="animate-rise pb-3">
                  <div className="flex items-center gap-2 pb-2">
                    <button
                      type="button"
                      onClick={() => setOpenRow(null)}
                      aria-label="Back to profile"
                      className="glass-pill flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 shadow-sm transition active:scale-90"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-stone-600">
                      Bookmarked Recipes
                    </span>
                  </div>
                  <div className="space-y-2">
                  {RECIPES.map((recipe) => (
                    <div key={recipe.name} className="flex items-center gap-2.5 rounded-xl bg-white/70 p-2.5">
                      <div className="flex shrink-0 -space-x-2">
                        {recipe.ids.slice(0, 3).map((id) => {
                          const item = ITEMS_BY_ID[id]
                          if (!item) return null
                          return (
                            <span
                              key={id}
                              className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${item.tint} ring-2 ring-white`}
                            >
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                emoji={item.emoji}
                                badgeClassName={item.badge}
                                className="h-6 w-6 rounded-full"
                                emojiClassName="text-sm"
                              />
                            </span>
                          )
                        })}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-bold text-neutral-900">{recipe.name}</p>
                        <p className="text-[10px] font-medium text-stone-600">{recipe.meta}</p>
                      </div>
                    </div>
                  ))}
                  </div>
                </div>
              )}
            </div>

            <ListRow
              icon={Heart}
              label="Your Wishlist"
              sub={
                wishlistCount === 0
                  ? 'No saved items yet · tap a heart to save'
                  : `${wishlistCount} saved ${wishlistCount === 1 ? 'item' : 'items'} · move to bag in one tap`
              }
              badge={wishlistCount}
              onClick={onOpenWishlist}
            />
          </section>

          {/* preferences */}
          <Section title="Preferences" icon={Settings}>
            <div className="mt-1 divide-y divide-dashed divide-stone-200">
              <ToggleRow
                label="Appearance"
                desc="Light"
                icon={Sun}
                checked
                onChange={() => onToast && onToast('Appearance: Light')}
              />
              <ToggleRow
                label="Hide sensitive items"
                desc="Mask order totals and payment details"
                icon={EyeOff}
                checked={settings.hideSensitive}
                onChange={() => onToggleSetting('hideSensitive')}
              />
            </div>
          </Section>

          {/* order history */}
          <Section title="Order History" icon={ReceiptText} id="profile-orders">
            <div className="mt-1 divide-y divide-dashed divide-stone-200">
              {order && (
                <div className="flex items-center gap-2.5 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/10">
                    <ShoppingBag className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-neutral-900">Order {order.id}</p>
                    <p className="text-[10.5px] font-medium text-stone-600">
                      Just now · {order.lines.reduce((sum, line) => sum + line.qty, 0)} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-extrabold tabular-nums text-neutral-900">
                      {mask(formatINR(order.bill.total))}
                    </p>
                    <span className="mt-0.5 inline-block rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/15">
                      New
                    </span>
                  </div>
                </div>
              )}
              {PAST_ORDERS.map((past) => (
                <div key={past.id} className="flex items-center gap-2.5 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/70 text-stone-600 ring-1 ring-stone-200/60">
                    <ShoppingBag className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-neutral-900">Order {past.id}</p>
                    <p className="text-[10.5px] font-medium text-stone-600">
                      {past.date} · {past.items} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-extrabold tabular-nums text-neutral-900">
                      {mask(formatINR(past.amount))}
                    </p>
                    <span className="mt-0.5 inline-block rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/15">
                      Delivered
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {hideSensitive && (
              <p className="mt-2 rounded-xl bg-emerald-50 px-2.5 py-2 text-[10px] font-semibold text-emerald-700">
                Sensitive amounts are hidden.
              </p>
            )}
          </Section>

          {/* payment methods */}
          <Section title="Payment Methods" icon={CreditCard}>
            <div className="mt-2.5 space-y-2">
              {PAYMENTS.map((payment) => {
                const Icon = payment.icon
                return (
                  <div key={payment.label} className="flex items-center gap-2.5 rounded-xl bg-white/70 p-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 ring-1 ring-stone-200/60">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12px] font-bold text-neutral-900">{payment.label}</p>
                        {payment.chip && (
                          <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/15">
                            {payment.chip}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] font-medium text-stone-600">
                        {hideSensitive ? '••••••••' : payment.text}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          {/* notifications */}
          <Section title="Notifications" icon={Bell}>
            <div className="mt-1 divide-y divide-dashed divide-stone-200">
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

          <p className="mt-6 text-center text-[10.5px] font-medium text-stone-600">
            QuickAI v1.0 · Made for Hyderabad
          </p>
        </main>
      </div>
    </div>
  )
}
