import type {
  AutocompleteSuggestion,
  SearchFacets,
  SearchFilters,
  SearchResponse,
  SearchSort,
} from './types.js'
import { buildSearchIndex } from './index.js'
import { fuzzyIncludes, normalizeTr, tokenizeQuery } from './typo.js'
import { rankProducts, extractSponsored } from './ranking.js'
import { cacheKey, getCached, setCache } from './cache.js'
import { elasticsearchSearch, isElasticsearchEnabled } from './elasticsearch.js'
import { semanticSearch } from '../gateway/services/rag.service.js'

function textScore(doc: { name: string; description: string; tags: string[]; categoryName: string; region: string; sellerName: string }, query: string): number {
  if (!query.trim()) return 0.3
  const blob = normalizeTr(`${doc.name} ${doc.description} ${doc.tags.join(' ')} ${doc.categoryName} ${doc.region} ${doc.sellerName}`)
  const q = normalizeTr(query)
  let score = 0
  if (blob.includes(q)) score += 1.2
  for (const t of tokenizeQuery(query)) {
    if (fuzzyIncludes(t, blob)) score += 0.4
  }
  return score
}

function applyFilters<T extends { category: string; region: string; price: number; rating: number; inStock: boolean; sellerId: string; variants: string[]; campaign: boolean; organic: boolean }>(
  docs: T[],
  filters: SearchFilters,
): T[] {
  return docs.filter((d) => {
    if (filters.category?.length && !filters.category.includes(d.category)) return false
    if (filters.region?.length && !filters.region.includes(d.region)) return false
    if (filters.priceMin != null && d.price < filters.priceMin) return false
    if (filters.priceMax != null && d.price > filters.priceMax) return false
    if (filters.ratingMin != null && d.rating < filters.ratingMin) return false
    if (filters.inStock && !d.inStock) return false
    if (filters.sellerId?.length && !filters.sellerId.includes(d.sellerId)) return false
    if (filters.variant?.length && !filters.variant.some((v) => d.variants.includes(v))) return false
    if (filters.campaign && !d.campaign) return false
    if (filters.organic && !d.organic) return false
    return true
  })
}

function buildFacets(docs: Awaited<ReturnType<typeof buildSearchIndex>>): SearchFacets {
  const catMap = new Map<string, { label: string; count: number }>()
  const regionMap = new Map<string, number>()
  const sellerMap = new Map<string, { label: string; count: number }>()
  const variantMap = new Map<string, number>()
  let min = Infinity
  let max = 0
  let inStockCount = 0
  let campaignCount = 0

  for (const d of docs) {
    catMap.set(d.category, {
      label: d.categoryName,
      count: (catMap.get(d.category)?.count ?? 0) + 1,
    })
    regionMap.set(d.region, (regionMap.get(d.region) ?? 0) + 1)
    sellerMap.set(d.sellerId, {
      label: d.sellerName,
      count: (sellerMap.get(d.sellerId)?.count ?? 0) + 1,
    })
    for (const v of d.variants) variantMap.set(v, (variantMap.get(v) ?? 0) + 1)
    min = Math.min(min, d.price)
    max = Math.max(max, d.price)
    if (d.inStock) inStockCount++
    if (d.campaign) campaignCount++
  }

  return {
    categories: [...catMap.entries()].map(([value, { label, count }]) => ({ value, label, count })),
    regions: [...regionMap.entries()].map(([value, count]) => ({ value, label: value, count })),
    sellers: [...sellerMap.entries()].map(([value, { label, count }]) => ({ value, label, count })),
    variants: [...variantMap.entries()].map(([value, count]) => ({ value, label: value, count })),
    priceRange: { min: min === Infinity ? 0 : min, max },
    inStockCount,
    campaignCount,
  }
}

export async function advancedSearch(params: {
  query?: string
  filters?: SearchFilters
  sort?: SearchSort
  page?: number
  pageSize?: number
  useAi?: boolean
}): Promise<SearchResponse> {
  const start = Date.now()
  const query = (params.query ?? '').trim()
  const filters = params.filters ?? {}
  const sort = params.sort ?? 'relevance'
  const page = params.page ?? 1
  const pageSize = params.pageSize ?? 12

  const key = cacheKey('search', { query, filters, sort, page, pageSize })
  const cached = getCached<SearchResponse>(key)
  if (cached) return { ...cached, cached: true }

  const allDocs = await buildSearchIndex()
  let intent: string | undefined
  let suggestion: string | undefined
  let aiPowered = false

  // Elasticsearch öncelikli (varsa)
  if (isElasticsearchEnabled() && query) {
    const es = await elasticsearchSearch({ query, filters, page, pageSize })
    if (es) {
      const facets = buildFacets(applyFilters(allDocs, filters))
      const { organic, sponsored } = extractSponsored(es.hits, 2)
      const response: SearchResponse = {
        query,
        hits: organic,
        sponsored,
        facets,
        total: es.total,
        page,
        pageSize,
        tookMs: Date.now() - start,
        aiPowered: false,
        cached: false,
      }
      setCache(key, response)
      return response
    }
  }

  let pool = applyFilters(allDocs, filters)

  // AI semantic boost — Gemini niyet + ürün ID
  let aiProductIds: string[] = []
  if (params.useAi !== false && query.length >= 2) {
    try {
      const ai = await semanticSearch(query, 20)
      intent = ai.intent
      suggestion = ai.suggestion
      aiProductIds = ai.results.map((r) => r.productId)
      aiPowered = ai.aiPowered
    } catch {
      /* local only */
    }
  }

  const scored = pool
    .map((doc) => {
      let ts = textScore(doc, query)
      const aiRank = aiProductIds.indexOf(doc.id)
      if (aiRank >= 0) ts += 1.5 - aiRank * 0.05
      return { doc, textScore: query ? ts : 0.25 + (doc.featured ? 0.1 : 0) }
    })
    .filter((x) => (query ? x.textScore > 0.15 : true))

  let ranked = rankProducts(scored, sort, query)
  const { organic, sponsored } = extractSponsored(ranked, 2)
  ranked = organic

  const total = ranked.length
  const startIdx = (page - 1) * pageSize
  const hits = ranked.slice(startIdx, startIdx + pageSize)
  const facets = buildFacets(applyFilters(allDocs, filters))

  const response: SearchResponse = {
    query,
    hits,
    sponsored,
    facets,
    total,
    page,
    pageSize,
    tookMs: Date.now() - start,
    intent,
    suggestion,
    aiPowered,
    cached: false,
  }

  setCache(key, response, query ? 45_000 : 120_000)
  return response
}

export async function autocomplete(query: string, limit = 8): Promise<AutocompleteSuggestion[]> {
  const q = query.trim()
  if (!q) return []

  const key = cacheKey('ac', { q, limit })
  const cached = getCached<AutocompleteSuggestion[]>(key)
  if (cached) return cached

  const docs = await buildSearchIndex()
  const suggestions: AutocompleteSuggestion[] = []
  const nq = normalizeTr(q)

  const popularQueries = [
    'kahvaltılık doğal ürünler',
    'organik bal',
    'erken hasat zeytinyağı',
    'karadeniz ürünleri',
    'şekersiz reçel',
  ]
  for (const pq of popularQueries) {
    if (normalizeTr(pq).includes(nq) && suggestions.length < 3) {
      suggestions.push({ type: 'query', text: pq, meta: 'Popüler arama' })
    }
  }

  const products = docs
    .map((d) => ({ d, s: textScore(d, q) }))
    .filter((x) => x.s > 0.2)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit - suggestions.length)

  for (const { d } of products) {
    suggestions.push({
      type: 'product',
      text: d.name,
      slug: d.slug,
      productId: d.id,
      image: d.image,
      meta: `${d.region} · ${d.price} ₺`,
    })
  }

  const catSeen = new Set<string>()
  for (const d of docs) {
    if (catSeen.has(d.category)) continue
    if (normalizeTr(d.categoryName).includes(nq)) {
      catSeen.add(d.category)
      suggestions.push({
        type: 'category',
        text: d.categoryName,
        slug: d.category,
        meta: 'Kategori',
      })
    }
  }

  setCache(key, suggestions.slice(0, limit), 30_000)
  return suggestions.slice(0, limit)
}
