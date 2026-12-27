import { DeliveryNote } from './DeliveryPicker'
import { ArrowLeft } from 'lucide-react'
import { validPin } from '../lib/delivery'
import { useRef, useState } from 'react'
import {
  Bell,
  Check,
  CreditCard,
  EyeOff,
  Heart,
  MapPin,
  Plus,
  ReceiptText,
  RotateCcw,
  Settings,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import UserAvatar from './UserAvatar'
import { formatINR } from '../data/items'

function ToggleRow({ label, desc, icon: Icon, checked, onChange }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{label}</p>
        <p className="text-xs text-[var(--color-text-secondary)]">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-11 w-14 shrink-0 rounded-full before:absolute before:inset-x-0 before:inset-y-1.5 before:rounded-full before:transition-colors ${
          checked ? 'before:bg-[var(--color-emerald)]' : 'before:bg-[var(--color-text-secondary)]'
        }`}
      >
        <span
          className={`absolute top-2.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${
            checked ? 'left-7' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

export default function ProfileStage({
  onBack,
  orders = [],
  order,
  addresses = [],
  onAddAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  settings,
  onToggleSetting,
  wishlistCount = 0,
  onOpenWishlist,
  onResetDemoData,
  storageError,
}) {
  const reset = useRef(null)
  const add = useRef(null)
  const [pinError, setPinError] = useState(false)
  const [label, setLabel] = useState('')
  const [line1, setLine1] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  const hideSensitive = !!settings?.hideSensitive
  const mask = (value) => (hideSensitive ? '₹••••' : value)
  const displayOrders = orders.length > 0 ? orders : order ? [order] : []

  const submitAddress = (event) => {
    event.preventDefault()
    if (!validPin(pincode)) {
      setPinError(true)
      event.currentTarget.elements.pincode.focus()
      return
    }
    if (!label.trim() || !line1.trim() || !city.trim()) return
    onAddAddress &&
      onAddAddress({
        label: label.trim().toUpperCase(),
        line1: line1.trim(),
        line2: '',
        city: city.trim(),
        pincode: pincode.trim(),
      })
    closeAddress()
  }

  function closeAddress() {
    add.current.focus()
    setPinError(false)
    setLabel('')
    setLine1('')
    setCity('')
    setPincode('')
    setShowAddForm(false)
  }

  return (
    <div className="paper-bg min-h-full w-full">
      <header className="glass-header sticky top-0 z-20 px-4 py-3">
        <div className="flex items-center gap-3">
          <button className="grid size-11 shrink-0 place-items-center" aria-label="Back" onClick={onBack}><ArrowLeft /></button>
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
              Profile
            </p>
            <h1 className="font-[var(--font-manrope)] text-[1.375rem] font-bold leading-tight text-[var(--color-text-primary)]">
              QuickAI Shopper
            </h1>
          </div>
          <span className="glass-pill rounded-full px-3 py-1 text-[0.6875rem] font-bold text-[var(--color-text-secondary)]">
            Local only
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-[960px] space-y-4 px-4 pb-28 pt-5 lg:px-8 lg:pb-12">
        {storageError && (
          <div role="alert" className="rounded-2xl border border-[var(--color-error)]/40 bg-[var(--color-white)] p-4 text-sm text-[var(--color-error)]">
            Local storage warning: {storageError}
          </div>
        )}

        {/* Quick stats */}
        <div className="profile-summary grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="bento-card p-4">
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Orders</p>
            <p className="mt-1 text-[1.375rem] font-bold tabular-nums text-[var(--color-text-primary)]">
              {displayOrders.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWishlist}
            className="bento-card flex items-center justify-between p-4 text-left hover:border-[var(--color-emerald)]/40"
          >
            <div>
              <p className="text-xs font-medium text-[var(--color-text-secondary)]">Wishlist</p>
              <p className="mt-1 text-[1.375rem] font-bold tabular-nums text-[var(--color-text-primary)]">
                {wishlistCount}
              </p>
            </div>
            <Heart className="h-5 w-5 text-[var(--color-error)]" />
          </button>
          <div className="bento-card col-span-2 p-4 sm:col-span-1">
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Saved Addresses</p>
            <p className="mt-1 text-[1.375rem] font-bold tabular-nums text-[var(--color-text-primary)]">
              {addresses.length}
            </p>
          </div>
        </div>

        {/* Addresses (persisted in IndexedDB) */}
        <section className="bento-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[var(--color-emerald)]" />
              <h2 className="font-[var(--font-manrope)] text-lg font-bold text-[var(--color-text-primary)]">
                Address Book
              </h2>
            </div>
            {onAddAddress && (
              <button
                type="button"
                ref={add}
                aria-expanded={showAddForm}
                onClick={() => showAddForm ? closeAddress() : setShowAddForm(true)}
                className="flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)] px-3 text-sm font-semibold text-[var(--color-text-primary)]"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            )}
          </div>

          {showAddForm && (
            <form onSubmit={submitAddress} className="mt-3 grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-warm-ivory)] p-3.5 sm:grid-cols-2">
              <p className="text-sm sm:col-span-2">* Required fields · Demo addresses only</p>
              {[
                ['Address label', label, setLabel, 'Home or work'],
                ['Pincode', pincode, setPincode, '6 digits'],
                ['Address line 1', line1, setLine1, 'Street or flat'],
                ['City', city, setCity, 'City'],
              ].map(([title, value, update, hint]) => {
                const isPin = update === setPincode
                return <label key={title} className="min-w-0 text-sm font-semibold">
                  {title} *
                  <input required aria-label={title} value={value} placeholder={hint}
                    name={isPin ? 'pincode' : title} inputMode={isPin ? 'numeric' : 'text'}
                    pattern={isPin ? undefined : '.*[^ ].*'}
                    aria-invalid={isPin && pinError} aria-describedby={isPin && pinError ? 'pin-error' : undefined}
                    onChange={event => {
                      update(event.target.value)
                      if (isPin) setPinError(false)
                    }}
                    className="mt-1 block h-12 w-full rounded-xl border border-[var(--color-text-secondary)] bg-white px-3 font-normal placeholder:text-[var(--color-text-secondary)]" />
                  {isPin && pinError && <span id="pin-error" role="alert" className="text-[var(--color-error)]">Enter a six-digit PIN.</span>}
                </label>
              })}
              <button type="button" className="min-h-11" onClick={closeAddress}>Cancel</button>
              <button type="submit" className="btn-emerald h-11 text-sm font-semibold">
                Save address
              </button>
            </form>
          )}

          <div className="mt-3 space-y-2.5">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="address-row flex flex-col gap-2 border-t border-[var(--color-border)] py-3 [overflow-wrap:anywhere] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-[var(--color-fresh-mint)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-deep-forest)]">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                    {addr.line1}, {addr.city} {addr.pincode}
                    {!validPin(addr.pincode) && " · Invalid PIN. Add a replacement address."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!addr.isDefault && validPin(addr.pincode) && onSetDefaultAddress && (
                    <button
                      type="button"
                      onClick={() => onSetDefaultAddress(addr.id)}
                      className="flex min-h-11 items-center gap-1 rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Set default
                    </button>
                  )}
                  {addresses.length > 1 && onDeleteAddress && (
                    <button
                      type="button"
                      onClick={() => onDeleteAddress(addr.id)}
                      aria-label={`Delete ${addr.label} address`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-error)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Order History (immutable price snapshots) */}
        <section className="bento-card p-5">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-[var(--color-emerald)]" />
            <h2 className="font-[var(--font-manrope)] text-lg font-bold text-[var(--color-text-primary)]">
              Order history
            </h2>
          </div>

          {displayOrders.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
              No simulated orders placed yet. Placed orders store immutable price snapshots in IndexedDB.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--color-border)]">
              {displayOrders.map((ord) => {
                const ordItems = ord.items || ord.lines || []
                const itemCount = ordItems.reduce((sum, l) => sum + (l.quantity ?? l.qty ?? 0), 0)
                const total = ord.total ?? ord.bill?.total ?? 0
                const created = new Date(ord.createdAt || ord.at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
                return (
                  <div key={ord.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
                      <ShoppingBag className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="[overflow-wrap:anywhere] text-sm font-semibold text-[var(--color-text-primary)]">
                        Order {ord.id}
                      </p>
                        <DeliveryNote order={ord} />
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {created} · {itemCount} {itemCount === 1 ? 'item' : 'items'} · simulated snapshot
                      </p>
                    </div>
                    <span className="text-sm font-bold tabular-nums text-[var(--color-text-primary)]">
                      {mask(formatINR(total))}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Demo Payment Method Note */}
        <section className="bento-card flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-fresh-mint)] text-[var(--color-emerald)]">
            <CreditCard className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-[var(--color-text-primary)]">Demo Payment Only</p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              No real UPI IDs, cards, or payment credentials are requested or stored.
            </p>
          </div>
        </section>

        {/* Preferences */}
        <section className="bento-card p-5">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[var(--color-emerald)]" />
            <h2 className="font-[var(--font-manrope)] text-lg font-bold text-[var(--color-text-primary)]">
              Preferences
            </h2>
          </div>
          <div className="mt-2 divide-y divide-[var(--color-border)]">
            <ToggleRow
              label="Hide sensitive amounts"
              desc="Mask order totals in history"
              icon={EyeOff}
              checked={hideSensitive}
              onChange={() => onToggleSetting('hideSensitive')}
            />
            <ToggleRow
              label="Simulated order alerts"
              desc="Local demo notification preference"
              icon={Bell}
              checked={!!settings?.push}
              onChange={() => onToggleSetting('push')}
            />
          </div>
        </section>

        {onResetDemoData && (
          <section className="bento-card flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="text-sm font-bold text-[var(--color-text-primary)]">Reset Local Demo Data</p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Clears cart, wishlist, addresses, preferences, and simulated orders from this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => reset.current.showModal()}
              className="flex h-11 items-center gap-2 rounded-xl border border-[var(--color-error)]/40 bg-white px-4 text-sm font-semibold text-[var(--color-error)] hover:bg-[var(--color-warm-ivory)]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Data
            </button>
            <dialog ref={reset} aria-labelledby="reset-title" className="bento-card m-auto w-[min(400px,90vw)] space-y-4 p-5 backdrop:bg-black/30">
              <h2 id="reset-title" className="text-xl font-bold">Reset local demo data?</h2>
              <p>This clears your cart, wishlist, addresses, preferences, onboarding and simulated orders in this browser. This cannot be undone.</p>
              <div className="flex flex-wrap justify-end gap-3">
                <button className="min-h-11 px-3" onClick={() => reset.current.close()}>Cancel</button>
                <button className="min-h-11 rounded-xl bg-[var(--color-error)] px-3 font-semibold text-white"
                  onClick={() => { reset.current.close(); onResetDemoData() }}>Reset Data</button>
              </div>
            </dialog>
          </section>
        )}
      </div>
    </div>
  )
}
