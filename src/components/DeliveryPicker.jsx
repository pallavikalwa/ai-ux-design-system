import { available, dates, dayLabel, deliveryLabel, deliverySnapshot, hours, windowLabel } from '../lib/delivery'

function Choice({ selected, children, ...props }) {
  return <button type="button" aria-pressed={selected}
    className="min-h-11 rounded-xl border border-[var(--color-text-secondary)] px-1 text-sm font-semibold aria-pressed:border-[var(--color-emerald)] aria-pressed:bg-[var(--color-emerald)] aria-pressed:text-white disabled:border-transparent disabled:bg-[var(--color-disabled)] disabled:text-[var(--color-text-secondary)] disabled:line-through"
    {...props}>{children}</button>
}

export function DeliveryNote({ order }) {
  if (!order.delivery) return null
  return <p className="my-2 text-sm tabular-nums">Simulated delivery · {deliveryLabel(order.delivery)}</p>
}

export default function DeliveryPicker({ value, now, onChange }) {
  const [today, ...future] = dates(now)
  const scheduled = value.type === 'Scheduled'
  const date = scheduled ? value.date : today
  const valid = deliverySnapshot(value, now)
  const expired = !hours.some(hour => available(date, hour, now))
  return <fieldset className="min-w-0 space-y-3">
    <legend className="mb-2 font-semibold">Delivery preference</legend>
    <div className="grid grid-cols-1 gap-1 min-[370px]:grid-cols-3">
      {['Standard', 'Later today', 'Scheduled'].map(type =>
        <Choice key={type} selected={value.type === type} onClick={() => {
          if (type !== value.type) onChange({ type, date: type === 'Scheduled' ? future[0] : today, start: null })
        }}>{type}</Choice>)}
    </div>
    {scheduled && <label className="block">Delivery date
      <select className="mt-1 block min-h-11 w-full rounded-xl border px-2" value={date}
        onChange={event => onChange({ ...value, date: event.target.value, start: null })}>
        {!future.includes(date) && <option value={date} disabled>Choose a future date</option>}
        {future.map(day => <option key={day} value={day}>{dayLabel(day)}</option>)}
      </select>
    </label>}
    {value.type !== 'Standard' && <div className="grid grid-cols-2 gap-2 tabular-nums" role="group" aria-label="Local time windows">
      {hours.map(hour => <Choice key={hour} selected={!!valid && value.start === hour}
        disabled={!available(date, hour, now) || (scheduled && !future.includes(date))}
        onClick={() => onChange({ ...value, date, start: hour })}>
        {windowLabel(hour, hour + 2)}
      </Choice>)}
    </div>}
    <p role="status" className="text-sm font-medium tabular-nums">{valid ? deliveryLabel(valid) :
      !scheduled && expired ? 'No windows left today. Choose Standard or Scheduled.' :
      value.start != null ? 'Window expired. Choose another.' : 'Choose a delivery window.'}</p>
    <p className="text-xs">Simulated scheduling in local time. No delivery is guaranteed.</p>
  </fieldset>
}
