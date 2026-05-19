import { cosineSimilarity } from '../embeddings/openai.js'

export type ProductProfile = {
  productId: string
  embedding: number[]
  categoryId: string
  price: number
  tags: string[]
}

export type UserProfile = {
  likedCategories: Record<string, number>
  priceCentroid: number
  tasteVector: number[] // son tıklanan ürün embedding ortalaması
}

export function buildUserProfile(
  interactions: { product: ProductProfile; weight: number }[],
): UserProfile {
  const likedCategories: Record<string, number> = {}
  let priceSum = 0
  let wSum = 0
  const dim = interactions[0]?.product.embedding.length ?? 0
  const taste = new Array(dim).fill(0)

  for (const { product, weight } of interactions) {
    likedCategories[product.categoryId] =
      (likedCategories[product.categoryId] ?? 0) + weight
    priceSum += product.price * weight
    wSum += weight
    for (let i = 0; i < dim; i++) taste[i] += product.embedding[i] * weight
  }

  const tasteVector = taste.map((v) => v / (wSum || 1))
  return {
    likedCategories,
    priceCentroid: priceSum / (wSum || 1),
    tasteVector,
  }
}

export function scoreContentBased(
  user: UserProfile,
  candidate: ProductProfile,
): number {
  const semantic = cosineSimilarity(user.tasteVector, candidate.embedding)
  const catBoost = user.likedCategories[candidate.categoryId] ? 0.15 : 0
  const priceDiff = Math.abs(candidate.price - user.priceCentroid)
  const pricePenalty = Math.min(priceDiff / (user.priceCentroid + 1), 1) * 0.1
  return semantic + catBoost - pricePenalty
}
