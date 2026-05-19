import type { BoxResponse } from '../types/index.js'
import { buildUserProfile } from '../../recommendations/content-based.js'
import { hybridRecommend, buildTasteBox } from '../../recommendations/hybrid.js'
import { buildItemSimilarity } from '../../recommendations/collaborative.js'
import { getCatalog, type CatalogProduct } from './catalog.service.js'
import { generateText, isGeminiConfigured } from './gemini.service.js'
import { semanticSearch } from './rag.service.js'

const DEMO_INTERACTIONS = [
  { userId: 'demo', productId: 'p1', weight: 5 },
  { userId: 'demo', productId: 'p3', weight: 4 },
  { userId: 'u2', productId: 'p1', weight: 5 },
  { userId: 'u2', productId: 'p6', weight: 3 },
]

function mockVec(seed: string, dim = 32): number[] {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return Array.from({ length: dim }, (_, i) => Math.sin(h * (i + 1) * 0.02))
}

function inferProfileLabel(preference: string, diet?: string): string {
  const p = preference.toLowerCase()
  if (diet === 'vegan') return 'Vegan lezzet kutusu'
  if (diet === 'glutensiz') return 'Glutensiz seçkiler'
  if (p.includes('acı') || p.includes('aci')) return 'Acı sevenler kutusu'
  if (p.includes('kahvalt')) return 'Kahvaltı keyfi kutusu'
  if (p.includes('ege')) return 'Ege lezzetleri kutusu'
  if (p.includes('karadeniz')) return 'Karadeniz seçkisi'
  return 'Kişisel Yöresel Kutu'
}

export async function buildAiTasteBox(input: {
  budget?: number
  people?: number
  diet?: string
  preference?: string
  cartProductIds?: string[]
  favoriteIds?: string[]
  viewedIds?: string[]
}): Promise<BoxResponse> {
  const budget = input.budget ?? 500
  const people = input.people ?? 2
  const preference = input.preference ?? 'yöresel doğal ürünler'
  const profileLabel = inferProfileLabel(preference, input.diet)

  const catalog = await getCatalog()
  const search = await semanticSearch(preference, 10)

  const candidates = catalog.map((p) => ({
    productId: p.id,
    name: p.name,
    embedding: mockVec(p.id),
    categoryId: p.category,
    price: p.price,
    tags: p.tags,
    inStock: p.stock > 0,
  }))

  const vectorScores = new Map<string, number>()
  for (const r of search.results) vectorScores.set(r.productId, r.score)
  for (const c of candidates) {
    if (!vectorScores.has(c.productId)) vectorScores.set(c.productId, 0.2)
  }

  const profileIds = [...new Set([...(input.viewedIds ?? []), ...(input.favoriteIds ?? []), ...(input.cartProductIds ?? [])])]
  const interactions = profileIds
    .map((id) => {
      const product = candidates.find((c) => c.productId === id)
      if (!product) return null
      return { product, weight: (input.cartProductIds ?? []).includes(id) ? 5 : 2 }
    })
    .filter(Boolean) as { product: (typeof candidates)[0]; weight: number }[]

  const userProfile =
    interactions.length > 0
      ? buildUserProfile(interactions)
      : buildUserProfile([{ product: candidates[0], weight: 1 }])

  const ranked = hybridRecommend({
    userProfile,
    cartProductIds: input.cartProductIds ?? [],
    interactions: [
      ...DEMO_INTERACTIONS,
      ...(input.cartProductIds ?? []).map((id) => ({ userId: 's', productId: id, weight: 5 })),
    ],
    candidates,
    vectorScores,
  })

  const box = buildTasteBox({
    budget,
    people,
    diet: input.diet,
    preference,
    candidates,
    ranked,
  })

  const items = box.items.map((p) => {
    const raw = catalog.find((x) => x.id === p.productId)!
    return {
      productId: raw.id,
      slug: raw.slug,
      name: raw.name,
      price: raw.price,
      image: raw.images[0],
      region: raw.region,
    }
  })

  let message = `${profileLabel}: ${items.length} ürün, toplam ${box.totalPrice} ₺.`
  if (isGeminiConfigured()) {
    try {
      message = await generateText(
        `Kutu: ${JSON.stringify({ profileLabel, items: items.map((i) => i.name), total: box.totalPrice, preference })}\n2 cümle Türkçe açıklama yaz.`,
        'Yöresel Tadım asistanı. Samimi ton.',
      )
    } catch {
      /* keep default */
    }
  }

  return {
    message,
    items,
    totalPrice: box.totalPrice,
    budget: box.budget,
    profileLabel,
  }
}
