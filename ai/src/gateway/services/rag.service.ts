import type { ProductHit, SearchResponse } from '../types/index.js'
import { catalogSummaryForPrompt, getCatalog, type CatalogProduct } from './catalog.service.js'
import { generateJson, isGeminiConfigured } from './gemini.service.js'

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
}

function tokenize(q: string) {
  return normalize(q)
    .split(/\s+/)
    .filter((t) => t.length > 1)
}

function typoToleranceMatch(token: string, haystack: string): boolean {
  if (haystack.includes(token)) return true
  if (token.length >= 4) {
    const prefix = token.slice(0, Math.max(3, token.length - 1))
    if (haystack.includes(prefix)) return true
  }
  return false
}

function localScore(product: CatalogProduct, query: string): number {
  const q = normalize(query)
  const blob = normalize(`${product.name} ${product.region} ${product.description} ${product.tags.join(' ')}`)
  let score = 0
  if (blob.includes(q)) score += 1
  const tokens = tokenize(query)
  for (const t of tokens) {
    if (typoToleranceMatch(t, blob)) score += 0.35
  }
  if (q.includes('karadeniz') && product.tags.includes('karadeniz')) score += 0.5
  if (q.includes('ege') && product.tags.includes('ege')) score += 0.5
  if (q.includes('gluten') && product.tags.includes('glutensiz')) score += 0.5
  if (q.includes('seker') && product.tags.includes('şekersiz')) score += 0.5
  if (q.includes('kahvalti') && product.tags.includes('kahvaltılık')) score += 0.5
  if (q.includes('organik') && product.tags.includes('organik')) score += 0.4
  if (q.includes('recel') && product.category === 'recel-tursu') score += 0.35
  if (q.includes('bal') && product.category === 'bal-pekmez') score += 0.35
  return score
}

function toHit(p: CatalogProduct, score: number, reason?: string): ProductHit {
  return {
    productId: p.id,
    slug: p.slug,
    name: p.name,
    region: p.region,
    price: p.price,
    image: p.images[0],
    score,
    reason,
  }
}

type GeminiSearchResult = {
  intent: string
  productIds: string[]
  suggestion: string
}

export async function semanticSearch(query: string, limit = 8): Promise<SearchResponse> {
  const q = query.trim()
  const catalog = (await getCatalog()).filter((p) => p.stock > 0)

  const localRanked = catalog
    .map((p) => ({ p, score: localScore(p, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)

  let intent = 'ürün arama'
  let suggestion = 'Size uygun yöresel ürünleri listeledim.'
  let aiPowered = false
  let selectedIds = localRanked.slice(0, limit).map((x) => x.p.id)

  if (isGeminiConfigured()) {
    try {
      const geminiResult = await generateJson<GeminiSearchResult>(
        JSON.stringify({
          query: q,
          catalog: catalogSummaryForPrompt(catalog, 30),
        }),
        `Sen Yöresel Tadım pazaryeri arama motorusun.
Kullanıcı niyetini Türkçe analiz et.
Sadece catalog içindeki id'leri seç.
Şekersiz=reçel/bal şekersiz; Karadeniz=Rize,Trabzon,Artvin,Giresun; kahvaltılık=bal,peynir,zeytin,reçel.`,
      )
      intent = geminiResult.intent ?? intent
      suggestion = geminiResult.suggestion ?? suggestion
      if (geminiResult.productIds?.length) {
        selectedIds = [
          ...geminiResult.productIds,
          ...localRanked.map((x) => x.p.id),
        ].filter((id, i, arr) => arr.indexOf(id) === i)
      }
      aiPowered = true
    } catch {
      /* local fallback */
    }
  }

  const scoreMap = new Map(localRanked.map((x) => [x.p.id, x.score]))
  const results: ProductHit[] = []

  for (const id of selectedIds) {
    if (results.length >= limit) break
    const p = catalog.find((c) => c.id === id)
    if (!p) continue
    results.push(toHit(p, scoreMap.get(id) ?? 0.5, intent))
  }

  if (results.length === 0) {
    return {
      query: q,
      intent: 'sonuç yok',
      suggestion: 'Farklı bir anahtar kelime deneyin veya AI asistanına sorun.',
      results: [],
      aiPowered,
    }
  }

  return { query: q, intent, suggestion, results, aiPowered }
}

export async function findProductsForChat(message: string, limit = 5): Promise<ProductHit[]> {
  const { results } = await semanticSearch(message, limit)
  return results
}
