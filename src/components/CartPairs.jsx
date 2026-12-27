import { complements, computeBill, formatINR } from '../data/items'

// Only propose additions here. The caller opens a product or edits a pending review.
export default function CartPairs({ ids, blocked, onSelect, lines, budget, editing = false }) {
  const pairs = new Set(ids.flatMap(complements).filter(item => {
    if (blocked.has(item.id)) return false
    return budget == null || computeBill([...lines, { item, qty: 1 }]).total <= budget
  }))
  if (!pairs.size) return null

  return <div className={editing ? '' : 'bento-card p-4'}>
    <strong>Pairs well with</strong>
    <div className="mt-2 flex flex-wrap gap-2">
      {[...pairs].slice(0, 2).map(item => <button key={item.id}
        className="min-h-11 max-w-full rounded-xl bg-[var(--color-warm-ivory)] px-3 py-2 text-left text-sm tabular-nums"
        onClick={() => onSelect(item)}>
        {editing && '+ '}{item.name} · {item.unit} · {formatINR(item.price)}
      </button>)}
    </div>
  </div>
}
