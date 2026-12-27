import { validPin } from './lib/delivery'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, ChevronRight, ShoppingBag } from 'lucide-react'
import { Intro, Confirmation } from './components/Packing'
import { useNavigation } from './useNavigation'
import HomeStage from './components/HomeStage'
import CategoryStage from './components/CategoryStage'
import AiHubStage from './components/AiHubStage'
import ProfileStage from './components/ProfileStage'
import BottomNav from './components/BottomNav'
import BagStage from './components/BagStage'
import ReceiptStage from './components/ReceiptStage'
import TrackerStage from './components/TrackerStage'
import Onboarding from './components/Onboarding'
import WishlistStage from './components/WishlistStage'
import ProductDetail from './components/ProductDetail'
import { ITEMS, ITEMS_BY_ID, computeBill, formatINR } from './data/items'
import { useQuickAiStore } from './store/useQuickAiStore'

// Keep keyboard traversal in the topmost dialog, including nested checkout.
function wrapDialogFocus(event) {
  if (event.key !== 'Tab') return
  const dialog = event.target.closest('dialog[open]')
  if (!dialog) return
  const controls = [...dialog.querySelectorAll('button:enabled, input:enabled, select:enabled, summary, a[href]')]
    .filter(el => el.tabIndex >= 0 && el.closest('dialog') === dialog && el.getClientRects().length)
  const first = controls[0]
  const last = controls.at(-1)
  if (first && event.target === (event.shiftKey ? first : last)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target.focus()
  }
}

export default function App() {
  const hydrated = useQuickAiStore(s => s.hydrated)
  const [intro, setIntro] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), matchMedia('(prefers-reduced-motion: reduce)').matches ? 450 : 2050)
    return () => clearTimeout(timer)
  }, [])
  const session = useQuickAiStore(s => s.sessionContext)
  const cart = useQuickAiStore((s) => s.cart)
  const wishlist = useQuickAiStore((s) => s.wishlist)
  const addresses = useQuickAiStore((s) => s.addresses)
  const preferences = useQuickAiStore((s) => s.preferences)
  const onboardingCompleted = useQuickAiStore((s) => s.onboardingCompleted)
  const orders = useQuickAiStore((s) => s.orders)
  const isPlacingOrder = useQuickAiStore((s) => s.isPlacingOrder)
  const storageError = useQuickAiStore((s) => s.storageError)
  const hydrate = useQuickAiStore((s) => s.hydrate)
  const addItemsStore = useQuickAiStore((s) => s.addItems)
  const addQuantity = useQuickAiStore((s) => s.addQuantity)
  const incItem = useQuickAiStore((s) => s.incItem)
  const decItem = useQuickAiStore((s) => s.decItem)
  const toggleWishlist = useQuickAiStore((s) => s.toggleWishlist)
  const moveToBagStore = useQuickAiStore((s) => s.moveToBag)
  const addAddress = useQuickAiStore((s) => s.addAddress)
  const updateAddress = useQuickAiStore((s) => s.updateAddress)
  const deleteAddress = useQuickAiStore((s) => s.deleteAddress)
  const setDefaultAddress = useQuickAiStore((s) => s.setDefaultAddress)
  const togglePreference = useQuickAiStore((s) => s.togglePreference)
  const completeOnboarding = useQuickAiStore((s) => s.completeOnboarding)
  const finalizeOrder = useQuickAiStore((s) => s.finalizeOrder)
  const resetDemoData = useQuickAiStore((s) => s.resetDemoData)

  const [tab, setTab] = useState('home')
  const [view, setView] = useState(null)
  const [productId, setProductId] = useState(() => {
    const id = new URLSearchParams(location.search).get('item')
    return ITEMS.some(item => item.id === id) ? id : null
  })
  const { back, sheet, setSheet } = useNavigation(tab, view, productId, setTab, setView, setProductId)
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState(null)
  const [recent, setRecent] = useState([])
  useEffect(() => {
    setToast(null)
  }, [view, productId])

  const [homeKey, setHomeKey] = useState(0)
  const toastTimer = useRef(null)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const showToast = useCallback((text) => {
    clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text })
    toastTimer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const favs = useMemo(
    () => Object.fromEntries(wishlist.map((id) => [id, true])),
    [wishlist],
  )

  const lines = useMemo(
    () =>
      ITEMS.filter((item) => (cart[item.id] || 0) > 0).map((item) => ({
        item,
        qty: cart[item.id],
      })),
    [cart],
  )
  const bill = useMemo(() => computeBill(lines), [lines])
  const count = lines.reduce((sum, line) => sum + line.qty, 0)

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0]
  const addressLabel = defaultAddr
    ? `${defaultAddr.label} · ${[defaultAddr.line1, defaultAddr.line2, defaultAddr.city].filter(Boolean).join(', ')}`
    : 'HOME · Demo address'

  const addItems = useCallback(
    (ids, message) => {
      const { addedCount, rejected } = addItemsStore(ids)
      if (rejected.length > 0 && addedCount === 0) {
        showToast('Item unavailable or stock limit reached')
      } else if (message) {
        showToast(message)
      }
      if (view === 'ai' && addedCount > 0) {
        setView(null)
        setTab('home')
      }
    },
    [addItemsStore, showToast, view],
  )

  const inc = useCallback(
    (id) => {
      const res = incItem(id)
      if (!res.ok) {
        showToast(
          res.reason === 'stock_limit'
            ? `Demo stock limit reached (${res.maxStock})`
            : 'Item is out of stock',
        )
      }
    },
    [incItem, showToast],
  )

  const toggleFav = useCallback(
    (id) => {
      const added = toggleWishlist(id)
      showToast(added ? 'Added to Wishlist' : 'Removed from Wishlist')
    },
    [toggleWishlist, showToast],
  )

  const moveToBag = useCallback(
    (id) => {
      const res = moveToBagStore(id)
      const item = ITEMS_BY_ID[id]
      if (!res.ok) {
        showToast(res.reason === 'out_of_stock' ? 'Item is out of stock' : 'Stock limit reached')
        return
      }
      showToast(`${item ? item.name : 'Item'} moved to cart`)
    },
    [moveToBagStore, showToast],
  )

  const wishlistItems = useMemo(() => ITEMS.filter((item) => favs[item.id]), [favs])

  const [category, setCategory] = useState({ aisle: 'All', key: 0 })
  function browseCategory(aisle) {
    setCategory(previous => ({ aisle, key: previous.key + 1 }))
    selectTab('category')
  }

  const selectTab = (nextTab) => {
    setProductId(null)
    if (nextTab === 'cart') {
      setView('bag')
      return
    }
    setView(null)
    setTab(nextTab)
  }

  const openSearch = () => {
    setProductId(null)
    setView('search')
    requestAnimationFrame(() => document.querySelector('[data-search] input')?.focus())
  }

  const openWishlist = () => {
    setProductId(null)
    setView('wishlist')
  }

  const openAi = () => {
    setProductId(null)
    setView('ai')
  }

  const handleFinalize = async (delivery, payment) => {
    const snapshot = await finalizeOrder(delivery, payment)
    if (!snapshot) return
    setView('confirmed')
  }

  const resetToHome = () => {
    setView(null)
    setProductId(null)
    setTab('home')

  }

  const product = productId ? ITEMS_BY_ID[productId] : null

  const openProduct = useCallback((item) => {
    setRecent(prev => [item, ...prev.filter(p => p.id !== item.id)].slice(0, 8))
    setProductId(item.id)
  }, [])

  const closeProduct = useCallback(() => setProductId(null), [])

  const handleAddPack = useCallback(
    (id, n = 1) => {
      const res = addQuantity(id, n)
      if (!res.ok) {
        showToast(
          res.reason === 'stock_limit'
            ? `Demo stock limit reached (${res.maxStock})`
            : 'Item is out of stock',
        )
        return
      }
      showToast(res.capped ? `Added ${res.added} (demo stock cap reached)` : 'Added to cart')
    },
    [addQuantity, showToast],
  )

  const productProps = {
    bag: cart,
    favs,
    onInc: inc,
    onDec: decItem,
    onAdd: (id) => addItems([id]),
    onToggleFav: toggleFav,
    onOpenProduct: openProduct,
  }

  const cartVisible = (view === null || view === 'search') && !product && (tab === 'home' || tab === 'category') && count > 0
  const checkout = ['bag', 'review', 'catalogue'].includes(view)
  const navActiveTab = checkout ? 'cart' : tab
  const [orderScreen, orderId] = (view || '').split(':')
  const currentOrder = orderId ? orders.find(order => order.id === orderId) : orders[0]

  if (!hydrated || intro) return <Intro />
  if (!onboardingCompleted) {
    return (
      <div className="paper-bg min-h-dvh w-full">
        <Onboarding onFinish={completeOnboarding} />
      </div>
    )
  }

  return (
    <div onKeyDown={wrapDialogFocus} className="paper-bg flex min-h-dvh w-full overflow-x-hidden">
      <BottomNav
        tab={navActiveTab}
        aiActive={view === 'ai'}
        count={count}
        onTab={selectTab}
        onAi={openAi}
      />

      <main className="relative min-w-0 flex-1 overflow-x-hidden">
        {['home', 'search'].map(screen => (
          <div key={screen + homeKey} data-search={screen === 'search' ? true : undefined} hidden={!!product || (screen === 'home' ? view !== null || tab !== 'home' : view !== 'search')}>
            <HomeStage drawerOpen={sheet === screen} openDrawer={() => setSheet(screen)} {...productProps} onBrowse={browseCategory} search={screen === 'search'} recent={recent} orders={orders}
              addresses={addresses} onAddress={setDefaultAddress} count={count}
              onSearch={openSearch} onBack={back}
              query={screen === 'search' ? searchQuery : ''} setQuery={setSearchQuery}
              onOpenAi={openAi} onProfile={() => selectTab('profile')}
              onBudgetMission={() => {
                openAi()
                requestAnimationFrame(() => document.getElementById('mission-budget')?.focus())
              }}
              onOpenWishlist={openWishlist} wishlistCount={wishlistItems.length} />
          </div>
        ))}

        <div hidden={view !== null || !!product || tab !== 'category'}>
          <CategoryStage drawerOpen={sheet === 'category'} openDrawer={() => setSheet('category')} key={category.key} initialAisle={category.aisle}
            {...productProps}
            count={count}
            onOpenWishlist={openWishlist}
            onBack={back}
            wishlistCount={wishlistItems.length}
          />
        </div>

        {view === null && !product && tab === 'profile' && (
          <ProfileStage onBack={back}
            orders={orders}
            addresses={addresses}
            onAddAddress={addAddress}
            onUpdateAddress={updateAddress}
            onOpenOrder={(screen, id) => setView(screen + ':' + id)}
            onDeleteAddress={deleteAddress}
            onSetDefaultAddress={setDefaultAddress}
            settings={preferences}
            onToggleSetting={togglePreference}
            wishlistCount={wishlistItems.length}
            onOpenWishlist={openWishlist}
            onResetDemoData={async () => {
              await resetDemoData()
              setSearchQuery('')
              setRecent([])
              setHomeKey(k => k + 1)
              setView(null)
              setTab('home')
              showToast('Local demo data cleared')
            }}
            storageError={storageError}
          />
        )}

        <AiHubStage onBrowse={browseCategory} onShop={openSearch} onOpenProduct={openProduct} active={view === 'ai' && !product} onBack={back} onBag={() => selectTab('cart')} />

        {view === 'wishlist' && !product && (
          <WishlistStage
            items={wishlistItems}
            bag={cart}
            onInc={inc}
            onDec={decItem}
            onToggleFav={toggleFav}
            onMoveToBag={moveToBag}
            onBack={back}
            onOpenProduct={openProduct}
            onExplore={() => {
              setView(null)
              setTab('home')
            }}
          />
        )}

        <div hidden={!checkout || !!product}>
          <BagStage onOpenProduct={openProduct} stage={product ? null : view} onStage={setView}
            lines={lines} session={session}
            bill={bill}
            count={count}
            onInc={inc}
            onDec={decItem}
            onBack={back}
            onFinalize={handleFinalize}
            isPlacingOrder={isPlacingOrder}
            addresses={addresses} address={defaultAddr} onAddress={setDefaultAddress}
            addressLabel={addressLabel} addressValid={validPin(defaultAddr?.pincode)}
          />
        </div>

        {view === 'confirmed' && currentOrder && !product && (
          <Confirmation onOpenProduct={openProduct} onBack={back} order={currentOrder} onReceipt={() => setView('receipt')} onTrack={() => setView('track')} />
        )}

        {orderScreen === 'receipt' && !product && currentOrder && (
          <ReceiptStage onOpenProduct={openProduct}
            order={currentOrder}
            onConfirm={() => setView('track:' + currentOrder.id)}
            onHome={resetToHome}
            onBack={back}
          />
        )}

        {orderScreen === 'track' && !product && currentOrder && (
          <TrackerStage onReceipt={() => setView('receipt:' + currentOrder.id)} onOpenProduct={openProduct}
            order={currentOrder}
            onHome={resetToHome}
            onBack={back}
          />
        )}

        {product && (
          <ProductDetail onBrowse={browseCategory}
            key={product.id}
            item={product}
            qty={cart[product.id] || 0}
            favorite={!!favs[product.id]}
            count={count}
            onDec={decItem}
            onBack={back}
            onToggleFav={toggleFav}
            onAddToCart={handleAddPack}
            onOpenProduct={openProduct}
            onViewCart={() => {
              closeProduct()
              setView('bag')
            }}
            onSearch={openSearch}
            onToast={showToast}
          />
        )}

        {cartVisible && (
          <button
            type="button"
            onClick={() => selectTab('cart')}
            aria-label={`View cart, ${count} ${count === 1 ? 'item' : 'items'}, ${formatINR(bill.total)}`}
            className="btn-emerald fixed bottom-[calc(var(--nav-height)+12px+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-12 -translate-x-1/2 max-w-[95vw] items-center gap-2 rounded-xl px-5 shadow-lg lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-[13px] font-bold tabular-nums">
              View Cart · {count} {count === 1 ? 'item' : 'items'} · {formatINR(bill.total)}
            </span>
            <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </button>
        )}
      </main>


      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[70] flex justify-center px-4">
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="animate-rise flex max-w-[380px] items-center gap-2 rounded-full bg-[var(--color-text-primary)] px-4 py-2.5 text-[13px] font-semibold text-[var(--color-white)] shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-fresh-mint)]" />
            <span className="truncate">{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  )
}
