const API_BASE = import.meta.env.VITE_AI_API_URL ?? ''

export async function fetchAutocomplete(query, limit = 8) {
  const q = encodeURIComponent(query.trim())
  const res = await fetch(`${API_BASE}/api/ai/search/autocomplete?q=${q}&limit=${limit}`)
  if (!res.ok) throw new Error('Autocomplete failed')
  const data = await res.json()
  return data.suggestions ?? []
}

export async function fetchAdvancedSearch(payload) {
  const res = await fetch(`${API_BASE}/api/ai/search/advanced`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Search failed')
  }
  return res.json()
}

/** URL search params → API filters */
export function paramsToSearchPayload(params, overrides = {}) {
  const get = (k) => params.get(k) ?? ''
  const getList = (k) => {
    const v = params.get(k)
    return v ? v.split(',').filter(Boolean) : undefined
  }

  return {
    query: get('q') || undefined,
    filters: {
      category: get('kategori') ? [get('kategori')] : getList('kategori'),
      region: get('bolge') ? [get('bolge')] : getList('bolge'),
      priceMin: get('min') ? Number(get('min')) : undefined,
      priceMax: get('max') ? Number(get('max')) : undefined,
      ratingMin: get('puan') ? Number(get('puan')) : undefined,
      inStock: params.get('stok') === '1' ? true : undefined,
      sellerId: getList('satici'),
      variant: getList('varyant'),
      campaign: params.get('kampanya') === '1' ? true : undefined,
      organic: params.get('organik') === '1' ? true : undefined,
    },
    sort: mapSort(get('siralama')),
    page: Number(get('sayfa') || '1'),
    pageSize: 12,
    useAi: true,
    ...overrides,
  }
}

function mapSort(s) {
  const m = {
    populer: 'popular',
    relevance: 'relevance',
    puan: 'rating',
    'fiyat-artan': 'price_asc',
    'fiyat-azalan': 'price_desc',
  }
  return m[s] || 'relevance'
}

export function searchPayloadToParams(payload) {
  const p = new URLSearchParams()
  if (payload.query) p.set('q', payload.query)
  const f = payload.filters ?? {}
  if (f.category?.[0]) p.set('kategori', f.category[0])
  if (f.region?.[0]) p.set('bolge', f.region[0])
  if (f.priceMin != null) p.set('min', String(f.priceMin))
  if (f.priceMax != null) p.set('max', String(f.priceMax))
  if (f.ratingMin) p.set('puan', String(f.ratingMin))
  if (f.inStock) p.set('stok', '1')
  if (f.sellerId?.length) p.set('satici', f.sellerId.join(','))
  if (f.variant?.length) p.set('varyant', f.variant.join(','))
  if (f.campaign) p.set('kampanya', '1')
  if (f.organic) p.set('organik', '1')
  if (payload.sort && payload.sort !== 'relevance') {
    const rev = {
      popular: 'populer',
      relevance: 'relevance',
      rating: 'puan',
      price_asc: 'fiyat-artan',
      price_desc: 'fiyat-azalan',
    }
    p.set('siralama', rev[payload.sort] ?? payload.sort)
  }
  if (payload.page > 1) p.set('sayfa', String(payload.page))
  return p
}
