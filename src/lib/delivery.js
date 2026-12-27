export const estimate = 'Simulated delivery estimate · 20–30 min'
export const pinPattern = '[0-9]{6}'
const pin = new RegExp('^' + pinPattern + '$')
export const validPin = value => typeof value === 'string' && pin.test(value)

export const standard = Object.freeze({ type: 'Standard', date: null, start: null, end: null })
export const hours = [8, 10, 12, 14, 16, 18, 20]

const pad = value => String(value).padStart(2, '0')

// Local calendar days, including month boundaries and daylight-saving transitions.
export function dates(now) {
  return Array.from({ length: 8 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12)
    return [day.getFullYear(), pad(day.getMonth() + 1), pad(day.getDate())].join('-')
  })
}

export function dayLabel(date) {
  return new Date(date + 'T12:00').toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}

export function windowLabel(start, end) {
  return pad(start) + ':00–' + pad(end) + ':00'
}

export function available(date, hour, now) {
  return hours.includes(hour) && new Date(date + 'T' + pad(hour) + ':00') > now
}

export function deliverySnapshot(choice, now = new Date()) {
  if (choice?.type === 'Standard') return { ...standard }
  if (!choice) return null
  const { type, date, start } = choice
  const [today, ...future] = dates(now)
  const validDay = type === 'Later today' ? date === today : type === 'Scheduled' && future.includes(date)
  if (!validDay || !available(date, start, now)) return null
  return { type, date, start, end: start + 2 }
}

export function deliveryLabel(delivery) {
  if (!delivery) return ''
  if (delivery.type === 'Standard') return 'Standard · Earliest available'
  return [delivery.type, dayLabel(delivery.date), windowLabel(delivery.start, delivery.end)].join(' · ')
}
