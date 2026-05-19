/**
 * Item-based Collaborative Filtering (basitleştirilmiş)
 * Production: Spark ALS / implicit feedback matrix + Redis feature store
 */

export type Interaction = {
  userId: string
  productId: string
  weight: number // view=1, cart=3, purchase=5
}

/** Ürün-ürün benzerlik: cosine over co-purchase vectors */
export function buildItemSimilarity(
  interactions: Interaction[],
): Map<string, Map<string, number>> {
  const usersByProduct = new Map<string, Map<string, number>>()

  for (const { userId, productId, weight } of interactions) {
    if (!usersByProduct.has(productId)) usersByProduct.set(productId, new Map())
    const m = usersByProduct.get(productId)!
    m.set(userId, (m.get(userId) ?? 0) + weight)
  }

  const products = [...usersByProduct.keys()]
  const similarity = new Map<string, Map<string, number>>()

  for (const p of products) {
    similarity.set(p, new Map())
    const vecP = usersByProduct.get(p)!
    for (const q of products) {
      if (p === q) continue
      const vecQ = usersByProduct.get(q)!
      similarity.get(p)!.set(q, cosineSparse(vecP, vecQ))
    }
  }
  return similarity
}

function cosineSparse(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (const v of a.values()) na += v * v
  for (const v of b.values()) nb += v * v
  for (const [k, va] of a) {
    const vb = b.get(k)
    if (vb) dot += va * vb
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9)
}

/** Sepetteki ürünlere göre "birlikte alınanlar" önerisi */
export function recommendFromCart(
  cartProductIds: string[],
  itemSim: Map<string, Map<string, number>>,
  exclude: Set<string>,
  limit = 8,
): { productId: string; score: number }[] {
  const scores = new Map<string, number>()

  for (const pid of cartProductIds) {
    const neighbors = itemSim.get(pid)
    if (!neighbors) continue
    for (const [other, sim] of neighbors) {
      if (exclude.has(other)) continue
      scores.set(other, (scores.get(other) ?? 0) + sim)
    }
  }

  return [...scores.entries()]
    .map(([productId, score]) => ({ productId, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
