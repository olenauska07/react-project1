/** Лічильник для запасного варіанту: різні ID навіть у межах однієї мілісекунди. */
let fallbackCounter = 0

const hex = (byte: number): string => byte.toString(16).padStart(2, '0')

/** UUID v4 (RFC 4122) із 16 випадкових байтів. */
const uuidFromRandomValues = (cryptoApi: Crypto): string => {
  const bytes = cryptoApi.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40 // версія 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80 // варіант RFC 4122
  const h = Array.from(bytes, hex).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/**
 * Унікальний ідентифікатор запису.
 * crypto.randomUUID() є лише в безпечному контексті (HTTPS або localhost), тому
 * при відкритті за локальною IP-адресою по HTTP його немає. Порядок спроб:
 * randomUUID → UUID v4 через crypto.getRandomValues (доступний і по HTTP) →
 * Date.now() + Math.random() + лічильник.
 */
export function generateId(): string {
  const cryptoApi = globalThis.crypto as Crypto | undefined

  if (typeof cryptoApi?.randomUUID === 'function') {
    return cryptoApi.randomUUID()
  }

  if (typeof cryptoApi?.getRandomValues === 'function') {
    return uuidFromRandomValues(cryptoApi)
  }

  fallbackCounter = (fallbackCounter + 1) % Number.MAX_SAFE_INTEGER
  return [
    Date.now().toString(36),
    Math.random().toString(36).slice(2, 10),
    Math.random().toString(36).slice(2, 10),
    fallbackCounter.toString(36),
  ].join('-')
}
