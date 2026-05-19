import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { config } from '../config.js'

const PriceAdviceSchema = z.object({
  suggested_price: z.number(),
  change_percent: z.number(),
  rationale: z.string(),
  confidence: z.number(),
})

/**
 * Dinamik fiyatlandırma — kural + talep sinyali + LLM açıklama
 * Production: elasticity model, competitor scrape, margin guardrails
 */
export function computeDemandScore(signals: {
  views7d: number
  sales7d: number
  cartAdds7d: number
  stockLevel: number
  competitorAvgPrice?: number
}): number {
  const conversion = signals.sales7d / Math.max(signals.views7d, 1)
  const velocity = signals.sales7d / Math.max(signals.stockLevel, 1)
  const demand = conversion * 40 + velocity * 30 + signals.cartAdds7d * 0.5
  return Math.min(100, demand)
}

export async function suggestDynamicPrice(input: {
  currentPrice: number
  minPrice: number
  maxPrice: number
  demandScore: number
  campaignActive?: boolean
  productTitle: string
}) {
  let multiplier = 1
  if (input.demandScore > 70) multiplier = 1.05
  else if (input.demandScore < 25) multiplier = 0.92
  if (input.campaignActive) multiplier *= 0.95

  let suggested = Math.round(input.currentPrice * multiplier)
  suggested = Math.max(input.minPrice, Math.min(input.maxPrice, suggested))

  const client = new OpenAI({ apiKey: config.openaiApiKey })
  const completion = await client.beta.chat.completions.parse({
    model: config.chatModel,
    messages: [
      {
        role: 'system',
        content:
          'Fiyat stratejisti. Öneriyi gerekçelendir. Agresif indirim önerme; marj koru.',
      },
      {
        role: 'user',
        content: JSON.stringify({
          ...input,
          suggested_price_raw: suggested,
        }),
      },
    ],
    response_format: zodResponseFormat(PriceAdviceSchema, 'advice'),
  })

  const parsed = completion.choices[0].message.parsed
  return {
    suggested_price: parsed?.suggested_price ?? suggested,
    change_percent:
      parsed?.change_percent ??
      ((suggested - input.currentPrice) / input.currentPrice) * 100,
    rationale: parsed?.rationale ?? '',
    confidence: parsed?.confidence ?? 0.75,
  }
}
