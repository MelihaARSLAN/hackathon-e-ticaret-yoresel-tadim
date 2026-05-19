import { embedQuery, embedTexts, cosineSimilarity } from '../embeddings/openai.js'
import { config } from '../config.js'
import type { CatalogProduct } from './catalog.js'

const cache = new Map<string, number[]>()

function mockVec(seed: string, dim = 64): number[] {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return Array.from({ length: dim }, (_, i) => Math.sin(h * (i + 1) * 0.01))
}

export async function ensureProductEmbeddings(products: CatalogProduct[]) {
  const missing = products.filter((p) => !cache.has(p.id))
  if (missing.length === 0) return

  const texts = missing.map((p) => `${p.name}. ${p.description}. ${p.region}. ${p.tags.join(' ')}`)

  if (config.openaiApiKey) {
    try {
      const vecs = await embedTexts(texts)
      missing.forEach((p, i) => cache.set(p.id, vecs[i]))
      return
    } catch {
      console.warn('[AI] Embedding API kullanılamadı — sahte vektörler')
    }
  }

  for (const p of missing) cache.set(p.id, mockVec(p.id))
}

export function getEmbedding(productId: string): number[] | undefined {
  return cache.get(productId)
}

export async function searchBySemantic(
  query: string,
  products: CatalogProduct[],
  limit = 8,
) {
  await ensureProductEmbeddings(products)
  const q = query.trim().toLowerCase()

  let queryVec: number[]
  if (config.openaiApiKey) {
    try {
      queryVec = await embedQuery(query)
    } catch {
      queryVec = mockVec(query)
    }
  } else {
    queryVec = mockVec(query)
  }

  const tokens = q.split(/\s+/).filter(Boolean)

  function keywordScore(p: CatalogProduct) {
    const name = p.name.toLowerCase()
    const blob = `${name} ${p.region.toLowerCase()} ${p.description.toLowerCase()}`
    let score = 0
    if (blob.includes(q)) score += 0.85
    for (const t of tokens) {
      if (name.includes(t)) score += 0.35
      else if (blob.includes(t)) score += 0.15
    }
    return score
  }

  const scored = products
    .map((p) => {
      const emb = cache.get(p.id)!
      const semantic = cosineSimilarity(queryVec, emb)
      const kw = keywordScore(p)
      return { product: p, score: semantic * 0.45 + kw }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)

  return {
    results: scored.map((s) => ({
      productId: s.product.id,
      slug: s.product.slug,
      name: s.product.name,
      region: s.product.region,
      price: s.product.price,
      image: s.product.images[0],
      score: s.score,
      source: 'semantic' as const,
    })),
    usedOpenAI: Boolean(config.openaiApiKey),
  }
}
