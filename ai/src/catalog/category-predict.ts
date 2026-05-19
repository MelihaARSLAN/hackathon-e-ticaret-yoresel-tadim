import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { embedQuery, cosineSimilarity } from '../embeddings/openai.js'
import { config } from '../config.js'

const CategorySchema = z.object({
  category_id: z.string(),
  category_name: z.string(),
  confidence: z.number(),
})

export type CategoryCandidate = {
  id: string
  name: string
  description: string
  embedding?: number[]
}

/**
 * Kategori tahmini — vector NN + LLM fallback (sıfır-shot)
 */
export async function predictCategory(
  productTitle: string,
  productDescription: string,
  categories: CategoryCandidate[],
) {
  const text = `${productTitle}\n${productDescription}`
  const queryVec = await embedQuery(text)

  const withVec = await Promise.all(
    categories.map(async (c) => {
      const emb = c.embedding ?? (await embedQuery(`${c.name}: ${c.description}`))
      return { ...c, embedding: emb }
    }),
  )

  const ranked = withVec
    .map((c) => ({
      ...c,
      score: cosineSimilarity(queryVec, c.embedding!),
    }))
    .sort((a, b) => b.score - a.score)

  const top = ranked[0]
  if (top && top.score > 0.82) {
    return {
      category_id: top.id,
      category_name: top.name,
      confidence: top.score,
      method: 'embedding_nn' as const,
    }
  }

  const client = new OpenAI({ apiKey: config.openaiApiKey })
  const completion = await client.beta.chat.completions.parse({
    model: config.chatModel,
    messages: [
      {
        role: 'system',
        content: 'Ürünü en uygun kategoriye ata. Sadece listeden seç.',
      },
      {
        role: 'user',
        content: JSON.stringify({
          product: text,
          categories: categories.map((c) => ({ id: c.id, name: c.name })),
        }),
      },
    ],
    response_format: zodResponseFormat(CategorySchema, 'category'),
  })

  const parsed = completion.choices[0].message.parsed
  return {
    category_id: parsed?.category_id ?? top?.id,
    category_name: parsed?.category_name ?? top?.name,
    confidence: parsed?.confidence ?? 0.7,
    method: 'llm_zero_shot' as const,
  }
}
