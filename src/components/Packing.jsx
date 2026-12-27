import { DeliveryNote } from './DeliveryPicker'
import { ArrowLeft } from 'lucide-react'
import BrandedBag from './BrandedBag'
import { ITEMS_BY_ID, formatINR } from '../data/items'

export function Packing({ items }) {
  const products = items.map(line => ITEMS_BY_ID[line.productId]).filter(Boolean)
  return (
    <div className="packing" aria-hidden="true">
      <BrandedBag alt="" />
      {products.map((item, i) => (
        <img key={item.id} className="parcel" alt="" src={item.image} style={{
          left: (products.length === 1 ? 35 : 20 + (i % 4) * 29 / Math.min(3, products.length - 1)) + '%',
          top: (i % 2 ? 4 : 1) + '%',
          '--tilt': (i % 2 ? 13 : -13) + 'deg',
          animationDelay: (i * Math.min(300, 1150 / products.length)) + 'ms',
        }} />
      ))}
      <BrandedBag alt="" className="bag-front" />
    </div>
  )
}

export function Intro() {
  return <div className="paper-grain grid min-h-dvh place-content-center justify-items-center overflow-hidden bg-[var(--color-warm-ivory)] px-4 text-center">
    <Packing items={['milk', 'bread', 'coffee', 'chips'].map(productId => ({ productId }))} />
    <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[var(--color-emerald)]">QuickAI</h1>
    <p className="mt-2">Everyday essentials. Effortlessly.</p>
  </div>
}

export function Confirmation({ onOpenProduct, onBack, order, onReceipt, onTrack }) {
  return <>
    <button aria-label="Back" className="ml-4 mt-3 grid size-11 place-items-center" onClick={onBack}><ArrowLeft /></button>
    <section className="mx-auto flex min-h-[85dvh] max-w-sm flex-col items-center px-4 pb-24 pt-2 text-center">

    <h1 className="mt-4 text-2xl font-bold">Order Confirmed</h1>
    <DeliveryNote order={order} />
    <p className="my-2 text-sm">Prototype order {order.id} · No charge or dispatch</p>
    <p className="text-xl font-bold tabular-nums">Total {formatINR(order.total)}</p>
    <button className="btn-emerald mt-3 min-h-12 w-full" onClick={onTrack}>Track Order</button>
    <button className="min-h-12 w-full font-semibold" onClick={onReceipt}>View Receipt</button>
    <Packing items={order.items} />
    <ul className="mb-5 text-sm">{order.items.map(line =>
      <li key={line.productId}><button className="min-h-11 text-left" disabled={!ITEMS_BY_ID[line.productId]} onClick={() => onOpenProduct(ITEMS_BY_ID[line.productId])}>{line.nameSnapshot} × {line.quantity}</button></li>)}</ul>

  </section></>
}
