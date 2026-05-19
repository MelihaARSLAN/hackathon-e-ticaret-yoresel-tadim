import { useEffect, useState } from 'react'
import { fetchAiSearch } from '../services/aiApi'
import { PRODUCTS } from '../data/products'
import { enrichProduct } from '../utils/productMeta'

function localFallback(query) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.region.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q),
  )
    .slice(0, 5)
    .map((p) => ({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      region: p.region,
      price: p.price,
      image: p.images[0],
      score: 0.5,
      source: 'local',
    }))
}

export function useAiSearch(query, enabled) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [aiPowered, setAiPowered] = useState(false)
  const [intent, setIntent] = useState('')
  const [suggestion, setSuggestion] = useState('')

  useEffect(() => {
    const q = query.trim()
    if (!enabled || !q) {
      setResults([])
      setAiPowered(false)
      setIntent('')
      setSuggestion('')
      return undefined
    }

    let cancelled = false
    setLoading(true)

    const t = window.setTimeout(async () => {
      try {
        const data = await fetchAiSearch(q, 6)
        if (cancelled) return
        setResults(data.results ?? [])
        setAiPowered(Boolean(data.aiPowered))
        setIntent(data.intent ?? '')
        setSuggestion(data.suggestion ?? '')
      } catch {
        if (cancelled) return
        setResults(localFallback(q))
        setAiPowered(false)
        setIntent('')
        setSuggestion('')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 300)

    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [query, enabled])

  return { results, loading, aiPowered, intent, suggestion }
}

/** API sonucunu ProductCard uyumlu forma çevir */
export function aiResultToProduct(hit) {
  const base = PRODUCTS.find((p) => p.id === hit.productId)
  if (!base) return null
  return enrichProduct({
    ...base,
    aiScore: hit.score,
    aiSource: hit.source,
  })
}
