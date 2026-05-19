import { useEffect, useState } from 'react'
import { fetchAdvancedSearch, paramsToSearchPayload } from '../services/searchApi'
import { PRODUCTS } from '../data/products'

function localFallback(params) {
  const payload = paramsToSearchPayload(params)
  const q = (payload.query ?? '').toLowerCase()
  let list = [...PRODUCTS]
  const f = payload.filters ?? {}
  if (f.category?.[0]) list = list.filter((p) => p.category === f.category[0])
  if (f.region?.[0]) list = list.filter((p) => p.region === f.region[0])
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.region.toLowerCase().includes(q))
  if (f.priceMin != null) list = list.filter((p) => p.price >= f.priceMin)
  if (f.priceMax != null) list = list.filter((p) => p.price <= f.priceMax)
  if (f.ratingMin) list = list.filter((p) => p.rating >= f.ratingMin)
  if (f.inStock) list = list.filter((p) => p.stock > 0)

  return {
    hits: list.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      region: p.region,
      price: p.price,
      image: p.images[0],
      rating: p.rating,
      reviewCount: p.reviewCount,
      stock: p.stock,
      inStock: p.stock > 0,
      score: 0.5,
    })),
    sponsored: [],
    facets: { categories: [], regions: [], sellers: [], variants: [], priceRange: { min: 0, max: 9999 }, inStockCount: 0, campaignCount: 0 },
    total: list.length,
    page: 1,
    pageSize: 12,
    tookMs: 0,
    aiPowered: false,
    cached: false,
  }
}

export function useAdvancedSearch(searchParams) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const paramKey = searchParams.toString()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const t = window.setTimeout(async () => {
      try {
        const payload = paramsToSearchPayload(searchParams)
        const result = await fetchAdvancedSearch(payload)
        if (!cancelled) setData(result)
      } catch (e) {
        if (!cancelled) {
          setData(localFallback(searchParams))
          setError(e.message)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 280)

    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [paramKey, searchParams])

  return { data, loading, error }
}
