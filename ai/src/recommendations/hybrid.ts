import { scoreContentBased, type ProductProfile, type UserProfile } from './content-based.js'
import { recommendFromCart, type Interaction } from './collaborative.js'
import { buildItemSimilarity } from './collaborative.js'

export type HybridInput = {
  userProfile: UserProfile
  cartProductIds: string[]
  interactions: Interaction[]
  candidates: ProductProfile[]
  vectorScores: Map<string, number> // productId -> pinecone score
  weights?: { cf: number; cb: number; vec: number }
}

/**
 * Hybrid recommender — Trendyol/Amazon tipik ağırlıklandırma
 */
export function hybridRecommend(input: HybridInput, limit = 10) {
  const w = input.weights ?? { cf: 0.35, cb: 0.35, vec: 0.3 }
  const itemSim = buildItemSimilarity(input.interactions)
  const exclude = new Set([...input.cartProductIds])
  const cfList = recommendFromCart(input.cartProductIds, itemSim, exclude, limit * 2)

  const cfMap = new Map(cfList.map((x) => [x.productId, x.score]))
  let maxCf = Math.max(...cfList.map((x) => x.score), 1e-6)

  const ranked = input.candidates
    .filter((c) => !exclude.has(c.productId))
    .map((c) => {
      const cf = (cfMap.get(c.productId) ?? 0) / maxCf
      const cb = scoreContentBased(input.userProfile, c)
      const vec = input.vectorScores.get(c.productId) ?? 0
      const final = w.cf * cf + w.cb * cb + w.vec * vec
      return { productId: c.productId, score: final, breakdown: { cf, cb, vec } }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)

  return ranked
}

/** Yöresel Tadım Kutusu — kural + hybrid */
export function buildTasteBox(params: {
  budget: number
  people: number
  diet?: string
  preference?: string
  candidates: (ProductProfile & { name: string; inStock: boolean })[]
  ranked: { productId: string; score: number }[]
}) {
  const maxItems = params.people <= 2 ? 4 : params.people <= 4 ? 5 : 6
  let total = 0
  const picked: typeof params.candidates = []

  for (const r of params.ranked) {
    const p = params.candidates.find((c) => c.productId === r.productId)
    if (!p || !p.inStock) continue
    if (params.diet === 'vegan' && !p.tags.includes('vegan')) continue
    if (params.diet === 'glutensiz' && !p.tags.includes('glutensiz')) continue
    if (total + p.price > params.budget) continue
    picked.push(p)
    total += p.price
    if (picked.length >= maxItems) break
  }

  return { items: picked, totalPrice: total, budget: params.budget }
}
