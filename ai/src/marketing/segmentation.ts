import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { config } from '../config.js'

export type CustomerRfm = {
  userId: string
  recencyDays: number
  frequency: number
  monetary: number
}

/** RFM skorlama — müşteri segmentasyonu temeli */
export function rfmSegment(customers: CustomerRfm[]) {
  const recencies = customers.map((c) => c.recencyDays).sort((a, b) => a - b)
  const frequencies = customers.map((c) => c.frequency).sort((a, b) => a - b)
  const monetaries = customers.map((c) => c.monetary).sort((a, b) => a - b)

  const q = (arr: number[], p: number) => arr[Math.floor(arr.length * p)] ?? 0

  const r25 = q(recencies, 0.25)
  const f75 = q(frequencies, 0.75)
  const m75 = q(monetaries, 0.75)

  return customers.map((c) => {
    let segment = 'Hibernating'
    if (c.recencyDays <= r25 && c.frequency >= f75 && c.monetary >= m75)
      segment = 'Champions'
    else if (c.recencyDays <= r25 && c.frequency >= f75) segment = 'Loyal'
    else if (c.recencyDays > r25 && c.frequency >= f75) segment = 'At Risk'
    else if (c.recencyDays <= r25) segment = 'New Customers'
    return { ...c, segment }
  })
}

const CampaignSchema = z.object({
  campaign_name: z.string(),
  channel: z.enum(['email', 'push', 'in_app']),
  offer_type: z.string(),
  target_segment: z.string(),
  expected_uplift_percent: z.number(),
  copy_suggestion: z.string(),
})

/** AI kampanya önerisi — segment + satıcı KPI */
export async function suggestCampaign(input: {
  segment: string
  topCategories: string[]
  avgOrderValue: number
  sellerName?: string
}) {
  const client = new OpenAI({ apiKey: config.openaiApiKey })
  const completion = await client.beta.chat.completions.parse({
    model: config.chatModel,
    messages: [
      {
        role: 'system',
        content: 'Yöresel Tadım growth marketer. Yöresel ürün odaklı kampanya öner.',
      },
      { role: 'user', content: JSON.stringify(input) },
    ],
    response_format: zodResponseFormat(CampaignSchema, 'campaign'),
  })
  return completion.choices[0].message.parsed
}
