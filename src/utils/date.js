export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function toISO(date) {
  const d = new Date(date)
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

export function fromISO(iso) {
  if (!iso) return new Date()
  const [y, m, d] = String(iso).split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function formatLongDate(date = new Date()) {
  const d = date instanceof Date ? date : fromISO(date)
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatShortDate(date = new Date()) {
  const d = date instanceof Date ? date : fromISO(date)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function weekdayIndex(iso) {
  return (fromISO(iso).getDay() + 6) % 7
}

export function startOfWeek(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

export function weekDates(anchor = new Date()) {
  const start = startOfWeek(anchor)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return toISO(d)
  })
}

export function monthGrid(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return toISO(d)
  })
}

export function daysUntil(iso, base = toISO(new Date())) {
  if (!iso) return null
  return Math.round((fromISO(iso) - fromISO(base)) / 86400000)
}

export function relativeDue(iso) {
  const diff = daysUntil(iso)
  if (diff === null) return ''
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff < 0) return `${Math.abs(diff)}d overdue`
  return `In ${diff}d`
}

export function lastNDays(n, end = toISO(new Date())) {
  const d = fromISO(end)
  return Array.from({ length: n }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() - (n - 1 - i))
    return toISO(x)
  })
}
