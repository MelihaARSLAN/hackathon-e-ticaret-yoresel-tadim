import { useEffect, useState } from 'react'
import { fetchAutocomplete } from '../services/searchApi'
import { PRODUCTS } from '../data/products'

function localAutocomplete(query) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.region.toLowerCase().includes(q),
  )
    .slice(0, 6)
    .map((p) => ({
      type: 'product',
      text: p.name,
      slug: p.slug,
      productId: p.id,
      image: p.images[0],
      meta: `${p.region} · ${p.price} ₺`,
    }))
}

export function useAutocomplete(query, enabled) {
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const q = query.trim()
    if (!enabled || !q) {
      setSuggestions([])
      return undefined
    }

    let cancelled = false
    setLoading(true)

    const t = window.setTimeout(async () => {
      try {
        const res = await fetchAutocomplete(q, 8)
        if (!cancelled) setSuggestions(res)
      } catch {
        if (!cancelled) setSuggestions(localAutocomplete(q))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 200)

    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [query, enabled])

  return { suggestions, loading }
}
