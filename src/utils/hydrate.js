import { createInitialData } from '../data/initialData'

export function hydrate(raw) {
  const base = createInitialData()
  if (!raw || typeof raw !== 'object') return base
  const merged = { ...base }
  for (const key of Object.keys(base)) {
    const incoming = raw[key]
    if (incoming === undefined) continue
    if (
      typeof base[key] === 'object' &&
      !Array.isArray(base[key]) &&
      base[key] !== null &&
      typeof incoming === 'object' &&
      !Array.isArray(incoming) &&
      incoming !== null
    ) {
      merged[key] = { ...base[key], ...incoming }
    } else if (Array.isArray(base[key])) {
      merged[key] = Array.isArray(incoming) ? incoming : base[key]
    } else {
      merged[key] = incoming
    }
  }
  return merged
}
