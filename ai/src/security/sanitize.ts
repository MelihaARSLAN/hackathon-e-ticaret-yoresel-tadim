/**
 * XSS ve injection önleme — girdi temizleme katmanı
 */

const HTML_ESCAPE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
}

/** Reflected/stored XSS — HTML çıktısı öncesi */
export function escapeHtml(input: string): string {
  return String(input).replace(/[&<>"'/]/g, (c) => HTML_ESCAPE[c] ?? c)
}

/** Tehlikeli script/event pattern'leri */
const XSS_PATTERNS = [
  /<script\b/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /data:text\/html/i,
  /<\s*iframe/i,
  /expression\s*\(/i,
]

export function containsXssPayload(value: unknown): boolean {
  if (typeof value !== 'string') return false
  return XSS_PATTERNS.some((p) => p.test(value))
}

/** SQL injection imzaları — ORM/parametreli sorgu ile birlikte kullanın */
const SQL_PATTERNS = [
  /(\b)(union\s+select)(\b)/i,
  /(\b)(insert\s+into)(\b)/i,
  /(\b)(drop\s+table)(\b)/i,
  /(\b)(or\s+1\s*=\s*1)(\b)/i,
  /(\b)(;\s*--)/,
  /'\s*or\s*'/i,
  /benchmark\s*\(/i,
  /sleep\s*\(/i,
]

export function containsSqlInjection(value: unknown): boolean {
  if (typeof value !== 'string') return false
  return SQL_PATTERNS.some((p) => p.test(value))
}

/** Recursive body/query sanitizer */
export function deepSanitize(obj: unknown, depth = 0): unknown {
  if (depth > 8) return null
  if (obj == null) return obj
  if (typeof obj === 'string') {
    if (containsSqlInjection(obj) || containsXssPayload(obj)) {
      throw new Error('INVALID_INPUT')
    }
    return obj.trim()
  }
  if (Array.isArray(obj)) return obj.map((v) => deepSanitize(v, depth + 1))
  if (typeof obj === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (containsSqlInjection(k)) throw new Error('INVALID_INPUT')
      out[k] = deepSanitize(v, depth + 1)
    }
    return out
  }
  return obj
}
