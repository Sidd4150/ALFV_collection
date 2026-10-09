/** Only accept local paths; never pass untrusted URLs directly to navigation. */
export function safeRedirect(value: string | null, fallback = '/collection'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\x00-\x20]/.test(value)) return fallback
  try {
    const base = 'https://redirect.invalid'
    const url = new URL(value, base)
    if (url.origin !== base || url.pathname.startsWith('//')) return fallback
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
