import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, ChevronRight, ShoppingBag } from 'lucide-react'
import HomeStage from './components/HomeStage'
import CategoryStage from './components/CategoryStage'
import AiHubStage from './components/AiHubStage'
import ProfileStage from './components/ProfileStage'
import BottomNav from './components/BottomNav'
import MicModal from './components/MicModal'
import CameraModal from './components/CameraModal'
import AssistantModal from './components/AssistantModal'
import BagStage from './components/BagStage'
import ReceiptStage from './components/ReceiptStage'
import TrackerStage from './components/TrackerStage'
import Onboarding from './components/Onboarding'
import WishlistStage from './components/WishlistStage'
import ProductDetail from './components/ProductDetail'
import { ITEMS, ITEMS_BY_ID, computeBill, formatINR } from './data/items'
import { useQuickAiStore } from './store/useQuickAiStore'

export default function App() {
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
  const deleteAddress = useQuickAiStore((s) => s.deleteAddress)
  const setDefaultAddress = useQuickAiStore((s) => s.setDefaultAddress)
  const togglePreference = useQuickAiStore((s) => s.togglePreference)
  const completeOnboarding = useQuickAiStore((s) => s.completeOnboarding)
  const finalizeOrder = useQuickAiStore((s) => s.finalizeOrder)
  const resetDemoData = useQuickAiStore((s) => s.resetDemoData)

  const [tab, setTab] = useState('home')
  const [view, setView] = useState(null) // null | ai | bag | wishlist | receipt | track
  const [productId, setProductId] = useState(null)
  const [sheet, setSheet] = useState(null) // mic | camera | assistant
  const [activeOrder, setActiveOrder] = useState(null)
  const [toast, setToast] = useState(null)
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
    ? `${defaultAddr.label} · ${defaultAddr.line1}, ${defaultAddr.city}`
    : 'HOME · Demo address'

  const addItems = useCallback(
    (ids, message) => {
      const { addedCount, rejected } = addItemsStore(ids)
      setSheet(null)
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

  const selectTab = (nextTab) => {
    setSheet(null)
    setProductId(null)
    if (nextTab === 'cart') {
      setView('bag')
      return
    }
    setView(null)
    setTab(nextTab)
  }

  const openWishlist = () => {
    setSheet(null)
    setProductId(null)
    setView('wishlist')
  }

  const openAi = () => {
    setSheet(null)
    setProductId(null)
    setView('ai')
  }

  const handleFinalize = async () => {
    const snapshot = await finalizeOrder()
    if (!snapshot) return
    setActiveOrder(snapshot)
    setView('receipt')
  }

  const resetToHome = () => {
    setView(null)
    setSheet(null)
    setProductId(null)
    setTab('home')
    setHomeKey((k) => k + 1)
  }

  const product = productId ? ITEMS_BY_ID[productId] : null

  const openProduct = useCallback((item) => {
    setSheet(null)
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

  const cartVisible = view === null && !product && (tab === 'home' || tab === 'category') && count > 0
  const navActiveTab = view === 'bag' ? 'cart' : tab
  const currentOrder = activeOrder || orders[0] || null

  if (!onboardingCompleted) {
    return (
      <div className="paper-bg min-h-dvh w-full">
        <Onboarding onFinish={completeOnboarding} />
      </div>
    )
  }

  return (
    <div className="paper-bg flex min-h-dvh w-full overflow-x-hidden">
      <BottomNav
        tab={navActiveTab}
        aiActive={view === 'ai'}
        count={count}
        onTab={selectTab}
        onAi={openAi}
      />

      <main className="relative min-w-0 flex-1 overflow-x-hidden">
        {view === null && !product && tab === 'home' && (
          <HomeStage
            key={homeKey}
            {...productProps}
            count={count}
            addressLabel={addressLabel}
            onMic={() => setSheet('mic')}
            onOpenAi={openAi}
            onProfile={() => selectTab('profile')}
            onOpenWishlist={openWishlist}
            wishlistCount={wishlistItems.length}
          />
        )}

        {view === null && !product && tab === 'category' && (
          <CategoryStage
            {...productProps}
            count={count}
            onOpenWishlist={openWishlist}
            onBack={() => selectTab('home')}
            wishlistCount={wishlistItems.length}
          />
        )}

        {view === null && !product && tab === 'profile' && (
          <ProfileStage
            orders={orders}
            addresses={addresses}
            onAddAddress={addAddress}
            onDeleteAddress={deleteAddress}
            onSetDefaultAddress={setDefaultAddress}
            settings={preferences}
            onToggleSetting={togglePreference}
            wishlistCount={wishlistItems.length}
            onOpenWishlist={openWishlist}
            onResetDemoData={async () => {
              await resetDemoData()
              setActiveOrder(null)
              setView(null)
              setTab('home')
              showToast('Local demo data cleared')
            }}
            storageError={storageError}
          />
        )}

        {view === 'ai' && !product && <AiHubStage onBack={() => setView(null)} onOpenMode={setSheet} />}

        {view === 'wishlist' && !product && (
          <WishlistStage
            items={wishlistItems}
            bag={cart}
            onInc={inc}
            onDec={decItem}
            onToggleFav={toggleFav}
            onMoveToBag={moveToBag}
            onBack={() => setView(null)}
            onOpenProduct={openProduct}
            onExplore={() => {
              setView(null)
              setTab('home')
            }}
          />
        )}

        {view === 'bag' && !product && (
          <BagStage
            lines={lines}
            bill={bill}
            count={count}
            onInc={inc}
            onDec={decItem}
            onBack={() => setView(null)}
            onFinalize={handleFinalize}
            isPlacingOrder={isPlacingOrder}
            addressLabel={addressLabel}
          />
        )}

        {view === 'receipt' && !product && currentOrder && (
          <ReceiptStage
            order={currentOrder}
            onConfirm={() => setView('track')}
            onHome={resetToHome}
            onBack={() => setView('bag')}
          />
        )}

        {view === 'track' && !product && currentOrder && (
          <TrackerStage
            order={currentOrder}
            onHome={resetToHome}
            onBack={() => setView('receipt')}
          />
        )}

        {product && (
          <ProductDetail
            key={product.id}
            item={product}
            qty={cart[product.id] || 0}
            favorite={!!favs[product.id]}
            count={count}
            cartTotal={bill.total}
            onBack={closeProduct}
            onToggleFav={toggleFav}
            onAddToCart={handleAddPack}
            onOpenProduct={openProduct}
            onViewCart={() => {
              closeProduct()
              setView('bag')
            }}
            onSearch={() => {
              closeProduct()
              setView(null)
              setTab('home')
            }}
            onToast={showToast}
          />
        )}

        {cartVisible && (
          <button
            type="button"
            onClick={() => selectTab('cart')}
            aria-label={`View cart, ${count} ${count === 1 ? 'item' : 'items'}, ${formatINR(bill.total)}`}
            className="btn-emerald fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-5 shadow-lg lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-[13px] font-bold tabular-nums">
              View Cart · {count} {count === 1 ? 'item' : 'items'} · {formatINR(bill.total)}
            </span>
            <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </button>
        )}
      </main>

      {sheet === 'mic' && <MicModal onClose={() => setSheet(null)} onAdd={addItems} />}
      {sheet === 'camera' && <CameraModal onClose={() => setSheet(null)} onAdd={addItems} />}
      {sheet === 'assistant' && <AssistantModal onClose={() => setSheet(null)} onAdd={addItems} />}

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
