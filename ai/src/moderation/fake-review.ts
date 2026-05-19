import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { embedTexts, cosineSimilarity } from '../embeddings/openai.js'
import { config } from '../config.js'

const VerdictSchema = z.object({
  risk_score: z.number().min(0).max(1),
  is_likely_fake: z.boolean(),
  reasons: z.array(z.string()),
})

/**
 * Sahte yorum tespiti — çok katmanlı (Trendyol Trust & Safety benzeri)
 * 1) Aynı metin kopyası (embedding similarity)
 * 2) Davranışsal sinyaller (hesap yaşı, sipariş yok)
 * 3) LLM judge (bağlam: ürün + yorum)
 */
export async function detectFakeReview(input: {
  reviewText: string
  productTitle: string
  hasVerifiedPurchase: boolean
  accountAgeDays: number
  recentDuplicateEmbeddings?: number[][]
}) {
  let risk = 0
  const reasons: string[] = []

  if (!input.hasVerifiedPurchase) {
    risk += 0.15
    reasons.push('Doğrulanmış alışveriş yok')
  }
  if (input.accountAgeDays < 7) {
    risk += 0.2
    reasons.push('Yeni hesap')
  }

  if (input.recentDuplicateEmbeddings?.length) {
    const [current] = await embedTexts([input.reviewText])
    for (const prev of input.recentDuplicateEmbeddings) {
      const sim = cosineSimilarity(current, prev)
      if (sim > 0.92) {
        risk += 0.45
        reasons.push(`Metin benzerliği çok yüksek (${sim.toFixed(2)})`)
        break
      }
    }
  }

  const client = new OpenAI({ apiKey: config.openaiApiKey })
  const completion = await client.beta.chat.completions.parse({
    model: config.chatModel,
    messages: [
      {
        role: 'system',
        content:
          'E-ticaret sahte yorum analisti. Sadece JSON. Spam, bot, alakasız övgü, rakip karalama tespit et.',
      },
      {
        role: 'user',
        content: `Ürün: ${input.productTitle}\nYorum: ${input.reviewText}`,
      },
    ],
    response_format: zodResponseFormat(VerdictSchema, 'verdict'),
  })

  const llm = completion.choices[0].message.parsed
  const llmRisk = llm?.risk_score ?? 0.3
  risk = Math.min(1, risk * 0.5 + llmRisk * 0.5)

  return {
    risk_score: risk,
    is_likely_fake: risk >= 0.65 || llm?.is_likely_fake === true,
    reasons: [...reasons, ...(llm?.reasons ?? [])],
  }
}
