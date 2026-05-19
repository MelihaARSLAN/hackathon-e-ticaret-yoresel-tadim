import { useCallback, useSyncExternalStore } from 'react'

const KEY = 'yt-recently-viewed'
const MAX = 12
const EMPTY = Object.freeze([])

let cachedRaw = null
let cachedSnapshot = EMPTY

function readSnapshot() {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = localStorage.getItem(KEY) ?? ''
    if (raw === cachedRaw) return cachedSnapshot
    cachedRaw = raw
    if (!raw) {
      cachedSnapshot = EMPTY
      return EMPTY
    }
    cachedSnapshot = JSON.parse(raw)
    return cachedSnapshot
  } catch {
    cachedRaw = ''
    cachedSnapshot = EMPTY
    return EMPTY
  }
}

function write(ids) {
  const raw = JSON.stringify(ids)
  localStorage.setItem(KEY, raw)
  cachedRaw = raw
  cachedSnapshot = ids
  window.dispatchEvent(new Event('yt-recently-viewed'))
}

const subscribe = (cb) => {
  const onStore = () => {
    cachedRaw = null
    cb()
  }
  window.addEventListener('yt-recently-viewed', onStore)
  window.addEventListener('storage', onStore)
  return () => {
    window.removeEventListener('yt-recently-viewed', onStore)
    window.removeEventListener('storage', onStore)
  }
}

export function useRecentlyViewed() {
  const ids = useSyncExternalStore(subscribe, readSnapshot, () => EMPTY)

  const trackView = useCallback((productId) => {
    if (!productId) return
    const current = readSnapshot()
    const next = [productId, ...current.filter((id) => id !== productId)].slice(0, MAX)
    write(next)
  }, [])

  return { viewedIds: ids, trackView }
}
