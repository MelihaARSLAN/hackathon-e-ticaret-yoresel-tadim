import OpenAI from 'openai'
import { buildUserProfile, type ProductProfile } from '../recommendations/content-based.js'
import { hybridRecommend, buildTasteBox } from '../recommendations/hybrid.js'
import { embedQuery } from '../embeddings/openai.js'
import { config } from '../config.js'
import { DEMO_INTERACTIONS, loadCatalog, type CatalogProduct } from './catalog.js'
import { ensureProductEmbeddings, getEmbedding, searchBySemantic } from './embeddingStore.js'
import { createRagChatbot } from '../rag/chatbot.js'

function toCandidate(p: CatalogProduct, embedding: number[]): ProductProfile & { name: string; inStock: boolean } {
  return {
    productId: p.id,
    name: p.name,
    embedding,
    categoryId: p.category,
    price: p.price,
    tags: p.tags,
    inStock: p.stock > 0,
  }
}

async function buildCandidates(products: CatalogProduct[]) {
  await ensureProductEmbeddings(products)
  return products.map((p) => toCandidate(p, getEmbedding(p.id)!))
}

export async function handleBox(body: {
  budget?: number
  people?: number
  diet?: string
  preference?: string
  cartProductIds?: string[]
  favoriteIds?: string[]
  viewedIds?: string[]
}) {
  const products = await loadCatalog()
  const candidates = await buildCandidates(products)

  const viewed = body.viewedIds ?? []
  const favorites = body.favoriteIds ?? []
  const cart = body.cartProductIds ?? []

  const profileIds = [...new Set([...viewed, ...favorites, ...cart])].slice(0, 8)
  const interactions = profileIds
    .map((id, i) => {
      const product = candidates.find((c) => c.productId === id)
      if (!product) return null
      const weight = cart.includes(id) ? 5 : favorites.includes(id) ? 3 : 1
      return { product, weight: weight + (8 - i) * 0.1 }
    })
    .filter(Boolean) as { product: ProductProfile & { name: string }; weight: number }[]

  const userProfile =
    interactions.length > 0
      ? buildUserProfile(interactions)
      : buildUserProfile([{ product: candidates[0], weight: 1 }])

  let vectorScores = new Map<string, number>()
  if (body.preference?.trim()) {
    await ensureProductEmbeddings(products)
    let qVec: number[]
    try {
      qVec = config.openaiApiKey
        ? await embedQuery(body.preference)
        : getEmbedding(products[0].id)!
    } catch {
      qVec = getEmbedding(products[0].id)!
    }
    const { cosineSimilarity } = await import('../embeddings/openai.js')
    for (const c of candidates) {
      vectorScores.set(c.productId, cosineSimilarity(qVec, c.embedding))
    }
  } else {
    vectorScores = new Map(candidates.map((c, i) => [c.productId, 0.5 + (i % 5) * 0.05]))
  }

  const allInteractions = [
    ...DEMO_INTERACTIONS,
    ...cart.map((productId) => ({ userId: 'session', productId, weight: 5 })),
  ]

  const ranked = hybridRecommend({
    userProfile,
    cartProductIds: cart,
    interactions: allInteractions,
    candidates,
    vectorScores,
  })

  const box = buildTasteBox({
    budget: body.budget ?? 500,
    people: body.people ?? 2,
    diet: body.diet,
    preference: body.preference,
    candidates,
    ranked,
  })

  const items = box.items.map((p) => {
    const raw = products.find((x) => x.id === p.productId)!
    return {
      productId: raw.id,
      slug: raw.slug,
      name: raw.name,
      price: raw.price,
      image: raw.images[0],
      region: raw.region,
    }
  })

  let message = `Bütçenize uygun ${items.length} ürünlük Yöresel Tadım Kutusu hazır. Toplam ${box.totalPrice} ₺.`
  if (config.openaiApiKey && body.preference) {
    try {
      const client = new OpenAI({ apiKey: config.openaiApiKey })
      const res = await client.chat.completions.create({
        model: config.chatModel,
        temperature: 0.6,
        max_tokens: 120,
        messages: [
          {
            role: 'system',
            content: 'Yöresel Tadım asistanı. 2 cümle, sıcak Türkçe, ürün isimlerini say.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              preference: body.preference,
              diet: body.diet,
              items: items.map((i) => i.name),
            }),
          },
        ],
      })
      message = res.choices[0]?.message?.content?.trim() || message
    } catch {
      /* fallback message */
    }
  }

  return {
    message,
    items,
    totalPrice: box.totalPrice,
    budget: box.budget,
    ranked: ranked.slice(0, 6).map((r) => ({ productId: r.productId, score: r.score })),
  }
}

export async function handleSearch(body: { query?: string; limit?: number }) {
  const q = (body.query ?? '').trim()
  if (!q) return { results: [], query: q }
  const products = await loadCatalog().then((list) => list.filter((p) => p.stock > 0))
  return { query: q, ...(await searchBySemantic(q, products, body.limit ?? 8)) }
}

let ragBot: Awaited<ReturnType<typeof createRagChatbot>> | null = null

async function keywordChat(message: string, products: CatalogProduct[]) {
  const { results } = await searchBySemantic(message, products, 4)
  const names = results.map((r) => r.name).join(', ')
  const answer =
    results.length > 0
      ? `Size şunları önerebilirim: ${names}. Detay için ürün sayfasına göz atın; stok ve fiyat günceldir.`
      : 'Aradığınız kriterde ürün bulamadım. Bütçe veya bölge belirtirseniz Yöresel Tadım Kutusu da hazırlayabilirim.'
  return { answer, sources: results.map((r) => r.productId) }
}

export async function handleChat(body: {
  message?: string
  history?: { role: 'human' | 'ai'; content: string }[]
}) {
  const message = (body.message ?? '').trim()
  if (!message) return { answer: 'Merhaba! Size nasıl yardımcı olabilirim?', sources: [] }

  const products = await loadCatalog()

  if (config.openaiApiKey && config.pineconeApiKey) {
    try {
      if (!ragBot) ragBot = await createRagChatbot()
      return await ragBot.ask(message, body.history ?? [])
    } catch (e) {
      console.warn('[AI] RAG kullanılamadı:', (e as Error).message)
    }
  }

  if (config.openaiApiKey) {
    try {
      const { results } = await searchBySemantic(message, products, 5)
      const client = new OpenAI({ apiKey: config.openaiApiKey })
      const res = await client.chat.completions.create({
        model: config.chatModel,
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content: `Yöresel Tadım müşteri asistanı. Sadece verilen ürün listesine dayan. Türkçe, kısa ve samimi.`,
          },
          {
            role: 'user',
            content: `Soru: ${message}\nÜrünler: ${JSON.stringify(results.map((r) => ({ name: r.name, price: r.price, region: r.region })))}`,
          },
        ],
      })
      return {
        answer: res.choices[0]?.message?.content ?? '',
        sources: results.map((r) => r.productId),
      }
    } catch {
      /* fallback */
    }
  }

  return keywordChat(message, products)
}
