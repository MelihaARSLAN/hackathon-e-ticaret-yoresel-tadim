import { createHash } from 'crypto'

type CacheEntry<T> = { value: T; expiresAt: number }

const store = new Map<string, CacheEntry<unknown>>()
const DEFAULT_TTL_MS = 60_000
const MAX_ENTRIES = 500

function prune() {
  const now = Date.now()
  for (const [k, v] of store) {
    if (v.expiresAt < now) store.delete(k)
  }
  if (store.size > MAX_ENTRIES) {
    const keys = [...store.keys()].slice(0, store.size - MAX_ENTRIES)
    keys.forEach((k) => store.delete(k))
  }
}

export function cacheKey(prefix: string, payload: unknown): string {
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16)
  return `${prefix}:${hash}`
}

export function getCached<T>(key: string): T | null {
  const entry = store.get(key)
  if (!entry) return null
  if (entry.expiresAt < Date.now()) {
    store.delete(key)
    return null
  }
  return entry.value as T
}

export function setCache<T>(key: string, value: T, ttlMs = DEFAULT_TTL_MS) {
  prune()
  store.set(key, { value, expiresAt: Date.now() + ttlMs })
}

export function invalidateCachePrefix(prefix: string) {
  for (const k of store.keys()) {
    if (k.startsWith(prefix)) store.delete(k)
  }
}
