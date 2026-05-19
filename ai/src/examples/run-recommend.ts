/**
 * Hybrid recommendation demo (API key gerekmez)
 */
import { buildUserProfile } from '../recommendations/content-based.js'
import { hybridRecommend, buildTasteBox } from '../recommendations/hybrid.js'
import { embedTexts } from '../embeddings/openai.js'
import { config } from '../config.js'

/** API key yoksa deterministik sahte vektör (demo) */
function mockVec(seed: number, dim = 8): number[] {
  return Array.from({ length: dim }, (_, i) => Math.sin(seed * (i + 1)))
}

const mockProducts = [
  { id: 'p1', name: 'Rize Çiçek Balı', category: 'bal', price: 420, tags: ['glutensiz', 'vejetaryen'] },
  { id: 'p2', name: 'Ayvalık Zeytinyağı', category: 'zeytin', price: 240, tags: ['vegan', 'glutensiz'] },
  { id: 'p3', name: 'Antep Fıstığı', category: 'kuruyemis', price: 220, tags: ['vegan', 'glutensiz'] },
]

async function main() {
  let embeddings: number[][]
  if (config.openaiApiKey) {
    try {
      embeddings = await embedTexts(mockProducts.map((p) => p.name))
    } catch {
      console.warn('Embedding API kullanılamadı — sahte vektörlerle devam')
      embeddings = mockProducts.map((_, i) => mockVec(i + 1))
    }
  } else {
    embeddings = mockProducts.map((_, i) => mockVec(i + 1))
  }

  const candidates = mockProducts.map((p, i) => ({
    productId: p.id,
    name: p.name,
    embedding: embeddings[i],
    categoryId: p.category,
    price: p.price,
    tags: p.tags,
    inStock: true,
  }))

  const userProfile = buildUserProfile([
    { product: candidates[0], weight: 3 },
    { product: candidates[1], weight: 1 },
  ])

  const vectorScores = new Map([
    ['p3', 0.88],
    ['p1', 0.75],
    ['p2', 0.7],
  ])

  const ranked = hybridRecommend({
    userProfile,
    cartProductIds: ['p1'],
    interactions: [
      { userId: 'u1', productId: 'p1', weight: 5 },
      { userId: 'u1', productId: 'p2', weight: 2 },
      { userId: 'u2', productId: 'p1', weight: 5 },
    ],
    candidates,
    vectorScores,
  })

  console.log('Hybrid recommendations:', ranked)

  const box = buildTasteBox({
    budget: 500,
    people: 2,
    diet: 'vegan',
    candidates,
    ranked,
  })
  console.log('Yöresel Tadım Kutusu:', box)
}

main().catch(console.error)
