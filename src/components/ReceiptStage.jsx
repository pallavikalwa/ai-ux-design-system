import { DeliveryNote } from './DeliveryPicker'
import { ArrowLeft, Bike, Home } from 'lucide-react'
import { ITEMS_BY_ID, formatINR } from '../data/items'

export default function ReceiptStage({ onOpenProduct, order, onConfirm, onHome, onBack }) {
  const items = order.items || order.lines.map(({ item, qty }) => ({
    productId: item.id,
    nameSnapshot: item.name,
    unitSnapshot: item.unit,
    unitPriceSnapshot: item.price,
    quantity: qty,
  }))
  const subtotal = order.subtotal ?? order.bill?.subtotal ?? 0
  const deliveryFee = order.deliveryFee ?? order.bill?.delivery ?? 0
  const savings = order.discount ?? order.bill?.savings ?? 0
  const total = order.total ?? order.bill?.total ?? 0
  const totalQty = items.reduce((sum, line) => sum + line.quantity, 0)
  const date = new Date(order.createdAt || order.at)

  const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

  return (
    <div className="paper-bg animate-slide-in-right min-h-full w-full">
      <header className="glass-header sticky top-0 z-20 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-primary)] active:scale-95"
          >
            <ArrowLeft />
          </button>
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-emerald)]">
              Receipt
            </p>
            <h1 className="font-[var(--font-manrope)] text-[20px] font-bold text-[var(--color-text-primary)]">
              Order details
            </h1>
          </div>
          <span className="h-11 w-11" aria-hidden="true" />
        </div>
      </header>

      <div className="mx-auto max-w-[420px] px-4 pb-28 pt-6">
        <div className="printer">
        <article aria-labelledby="receipt-title" className="receipt-paper paper-grain animate-receipt-in px-4 py-6 text-sm tabular-nums sm:px-6">
          <header className="text-center">
            <p className="text-xl font-extrabold tracking-tight text-[var(--color-emerald)]">QuickAI</p>
            <h2 id="receipt-title" className="my-2 text-4xl font-bold tracking-widest">RECEIPT</h2>
            <p className="font-semibold">Order {order.id}</p>
            <p>{dateStr} · {timeStr}</p>
            <DeliveryNote order={order} showAddress />
          </header>

          <table className="mt-4 w-full">
            <caption className="sr-only">Order charges in Indian rupees</caption>
            <thead>
              <tr>
                <th scope="col">Groceries ({totalQty})</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((line) => (
                <tr key={line.productId}>
                  <th scope="row"><button className="min-h-11 text-left" disabled={!ITEMS_BY_ID[line.productId]} onClick={() => onOpenProduct(ITEMS_BY_ID[line.productId])}>{line.nameSnapshot} × {line.quantity}</button></th>
                  <td>{formatINR(line.unitPriceSnapshot * line.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><th scope="row">Subtotal</th><td>{formatINR(subtotal)}</td></tr>
              <tr><th scope="row">Delivery fee</th><td>{formatINR(deliveryFee)}</td></tr>
              {savings > 0 && (
                <tr><th scope="row">Discount</th><td>−{formatINR(savings)}</td></tr>
              )}
              <tr className="text-lg font-bold"><th scope="row">TOTAL</th><td>{formatINR(total)}</td></tr>
            </tfoot>
          </table>
          <p className="mt-4 text-center text-xs">Simulated order · No payment charged</p>
        </article>
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className="btn-emerald flex h-12 w-full items-center justify-center gap-2 text-[15px] font-semibold"
          >
            <Bike className="h-5 w-5" />
            Track Order
          </button>
          <button
            type="button"
            onClick={onHome}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-white)] text-[14px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-warm-ivory)]"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
