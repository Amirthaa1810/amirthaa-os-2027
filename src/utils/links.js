export function safeHref(url) {
  if (!url) return ''
  const trimmed = String(url).trim()
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed
  return ''
}
