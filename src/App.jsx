import { useCallback, useMemo, useRef, useState } from 'react'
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
import { ITEMS, ITEMS_BY_ID, computeBill, formatINR, makeOrderId } from './data/items'

export default function App() {
  const [bag, setBag] = useState({})
  const [favs, setFavs] = useState({})
  const [tab, setTab] = useState('home') // home | category | cart | profile
  const [view, setView] = useState(null) // null | ai | bag | receipt | track
  const [productId, setProductId] = useState(null)
  const [sheet, setSheet] = useState(null) // mic | camera | assistant
  const [order, setOrder] = useState(null)
  const [toast, setToast] = useState(null)
  const [homeKey, setHomeKey] = useState(0)
  const [settings, setSettings] = useState({
    whatsapp: true,
    push: true,
    savings: false,
    hideSensitive: false,
  })
  const [onboarded, setOnboarded] = useState(false)
  const toastTimer = useRef(null)

  const showToast = useCallback((text) => {
    clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text })
    toastTimer.current = setTimeout(() => setToast(null), 2400)
  }, [])

  const lines = useMemo(
    () =>
      ITEMS.filter((item) => (bag[item.id] || 0) > 0).map((item) => ({
        item,
        qty: bag[item.id],
      })),
    [bag],
  )
  const bill = useMemo(() => computeBill(lines), [lines])
  const count = lines.reduce((sum, line) => sum + line.qty, 0)

  const addItems = useCallback(
    (ids, message) => {
      setBag((prev) => {
        const next = { ...prev }
        ids.forEach((id) => {
          next[id] = (next[id] || 0) + 1
        })
        return next
      })
      setSheet(null)
      if (message) showToast(message)
      if (view === 'ai') {
        setView(null)
        setTab('home')
      }
    },
    [showToast, view],
  )

  const inc = useCallback((id) => {
    setBag((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }, [])

  const dec = useCallback((id) => {
    setBag((prev) => {
      const qty = (prev[id] || 0) - 1
      const next = { ...prev }
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }, [])

  const toggleFav = useCallback(
    (id) => {
      const willAdd = !favs[id]
      setFavs((prev) => ({ ...prev, [id]: !prev[id] }))
      showToast(willAdd ? 'Added to Wishlist' : 'Removed from Wishlist')
    },
    [favs, showToast],
  )

  const moveToBag = useCallback(
    (id) => {
      setBag((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
      setFavs((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      const item = ITEMS.find((entry) => entry.id === id)
      showToast(`${item ? item.name : 'Item'} moved to bag`)
    },
    [showToast],
  )

  const wishlistItems = useMemo(() => ITEMS.filter((item) => favs[item.id]), [favs])
  const wishlistCount = wishlistItems.length

  const toggleSetting = useCallback((key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const selectTab = (nextTab) => {
    setSheet(null)
    if (nextTab === 'cart') {
      setView('bag')
      return
    }
    setView(null)
    setTab(nextTab)
  }

  const openWishlist = () => {
    setSheet(null)
    setView('wishlist')
  }

  const openAi = () => {
    setSheet(null)
    setView('ai')
  }

  const finalize = () => {
    if (lines.length === 0) return
    setOrder({
      id: makeOrderId(),
      at: Date.now(),
      lines,
      bill,
    })
    setView('receipt')
  }

  const resetToHome = () => {
    setBag({})
    setOrder(null)
    setView(null)
    setSheet(null)
    setTab('home')
    setHomeKey((k) => k + 1)
  }

  const product = productId ? ITEMS_BY_ID[productId] : null

  const openProduct = useCallback((item) => {
    setSheet(null)
    setProductId(item.id)
  }, [])

  const closeProduct = useCallback(() => setProductId(null), [])

  const productProps = {
    bag,
    favs,
    onInc: inc,
    onDec: dec,
    onAdd: (id) => addItems([id]),
    onToggleFav: toggleFav,
    onOpenProduct: openProduct,
  }

  const cartVisible = view === null && !product && (tab === 'home' || tab === 'category') && count > 0
  const navActiveTab = view === 'bag' ? 'cart' : tab

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#EFECE6] sm:p-6">
      {/* warm paper studio canvas */}
      <div className="pointer-events-none absolute -left-28 top-6 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-amber-100/60 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 top-10 h-56 w-56 rounded-full bg-white/70 blur-3xl" />

      <div className="relative">
        {/* phone side keys (desktop frame only) */}
        <span className="absolute -left-[3px] top-[118px] hidden h-8 w-[3px] rounded-full bg-neutral-800 sm:block" />
        <span className="absolute -left-[3px] top-[164px] hidden h-12 w-[3px] rounded-full bg-neutral-800 sm:block" />
        <span className="absolute -right-[3px] top-[148px] hidden h-16 w-[3px] rounded-full bg-neutral-800 sm:block" />

        <div className="relative w-[375px] sm:w-auto sm:rounded-[3.2rem] sm:bg-gradient-to-b sm:from-neutral-800 sm:via-neutral-900 sm:to-black sm:p-[12px] sm:shadow-[0_60px_100px_-35px_rgba(23,24,26,0.6),0_35px_50px_-30px_rgba(23,24,26,0.45),inset_0_1px_1px_rgba(255,255,255,0.22)]">
          {/* transform-gpu makes fixed children anchor to the phone screen */}
          <div className="paper-bg paper-grain relative h-[812px] w-[375px] transform-gpu overflow-hidden sm:rounded-[2.5rem] sm:ring-1 sm:ring-black/40">
            {tab === 'home' && (
              <HomeStage
                key={homeKey}
                {...productProps}
                count={count}
                onMic={() => setSheet('mic')}
                onOpenAi={openAi}
                onProfile={() => selectTab('profile')}
                onOpenWishlist={openWishlist}
                wishlistCount={wishlistCount}
              />
            )}

            {tab === 'category' && (
              <CategoryStage
                {...productProps}
                count={count}
                onOpenWishlist={openWishlist}
                onBack={() => selectTab('home')}
                wishlistCount={wishlistCount}
              />
            )}

            {tab === 'profile' && (
              <ProfileStage
                order={order}
                settings={settings}
                onToggleSetting={toggleSetting}
                onToast={showToast}
                wishlistCount={wishlistCount}
                onOpenWishlist={openWishlist}
              />
            )}

            {/* overlays */}
            {view === 'ai' && <AiHubStage onBack={() => setView(null)} onOpenMode={setSheet} />}

            {view === 'wishlist' && (
              <WishlistStage
                items={wishlistItems}
                bag={bag}
                onInc={inc}
                onDec={dec}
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

            {view === 'bag' && (
              <BagStage
                lines={lines}
                bill={bill}
                count={count}
                onInc={inc}
                onDec={dec}
                onBack={() => setView(null)}
                onFinalize={finalize}
              />
            )}

            {view === 'receipt' && order && (
              <ReceiptStage
                order={order}
                onConfirm={() => setView('track')}
                onHome={resetToHome}
                onBack={() => setView('bag')}
              />
            )}

            {view === 'track' && order && (
              <TrackerStage
                order={order}
                onHome={resetToHome}
                onToast={showToast}
                onBack={() => setView('receipt')}
              />
            )}

            {product && (
              <ProductDetail
                key={product.id}
                item={product}
                qty={bag[product.id] || 0}
                favorite={!!favs[product.id]}
                count={count}
                cartTotal={bill.total}
                onBack={closeProduct}
                onToggleFav={toggleFav}
                onAddToCart={(id, n = 1) =>
                  addItems(Array.from({ length: n }, () => id), 'Added to cart')}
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

            {/* floating cart pill: only on Home and Category when bag has items */}
            {cartVisible && (
              <button
                type="button"
                onClick={() => selectTab('cart')}
                aria-label={`View cart, ${count} ${count === 1 ? 'item' : 'items'}, ${formatINR(bill.total)}`}
                className="fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-[52px] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 text-white shadow-[0_18px_34px_-12px_rgba(16,185,129,0.85)] transition active:scale-[0.98]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <span className="text-[12.5px] font-extrabold tracking-tight">
                  View Cart · {count} {count === 1 ? 'item' : 'items'} · {formatINR(bill.total)}
                </span>
                <ChevronRight className="h-4 w-4" strokeWidth={2.8} />
              </button>
            )}

            {/* fixed glass bottom navigation */}
            {(view === null || view === 'bag') && !product && (
              <BottomNav
                tab={navActiveTab}
                count={count}
                onTab={selectTab}
                onAi={openAi}
              />
            )}

            {/* slide-up modals */}
            {sheet === 'mic' && <MicModal onClose={() => setSheet(null)} onAdd={addItems} />}
            {sheet === 'camera' && <CameraModal onClose={() => setSheet(null)} onAdd={addItems} />}
            {sheet === 'assistant' && <AssistantModal onClose={() => setSheet(null)} onAdd={addItems} />}

            {/* 6-screen launch onboarding */}
            {!onboarded && <Onboarding onFinish={() => setOnboarded(true)} />}

            {toast && (
              <div className="pointer-events-none absolute inset-x-0 top-4 z-[70] flex justify-center px-4">
                <div
                  key={toast.id}
                  role="status"
                  className="animate-rise flex max-w-[330px] items-center gap-2 rounded-full bg-neutral-900/95 px-4 py-2.5 text-[11.5px] font-bold text-white shadow-[0_16px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span className="truncate">{toast.text}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
