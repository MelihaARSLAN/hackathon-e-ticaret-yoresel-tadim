import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { config } from '../config.js'

const ProductCopySchema = z.object({
  description_html: z.string(),
  bullet_points: z.array(z.string()),
  producer_story_short: z.string(),
})

const SeoSchema = z.object({
  meta_title: z.string().max(60),
  meta_description: z.string().max(155),
  slug_suggestion: z.string(),
  keywords: z.array(z.string()),
})

const client = () => new OpenAI({ apiKey: config.openaiApiKey })

/** Otomatik ürün açıklaması — satıcı paneli */
export async function generateProductDescription(input: {
  title: string
  category: string
  region: string
  attributes: Record<string, string>
  tone?: 'warm' | 'premium'
}) {
  const completion = await client().beta.chat.completions.parse({
    model: config.chatModel,
    messages: [
      {
        role: 'system',
        content: `Yöresel Tadım ürün copywriter. Otantik, ${input.tone ?? 'warm'} ton.
Katkı maddesi uydurma. HTML: p, ul, li.`,
      },
      {
        role: 'user',
        content: JSON.stringify(input),
      },
    ],
    response_format: zodResponseFormat(ProductCopySchema, 'copy'),
  })
  return completion.choices[0].message.parsed
}

/** SEO meta — arama motoru optimizasyonu */
export async function generateSeoCopy(input: {
  title: string
  category: string
  region: string
  primary_keyword: string
}) {
  const completion = await client().beta.chat.completions.parse({
    model: config.chatModel,
    messages: [
      {
        role: 'system',
        content:
          'SEO uzmanı. Türkçe. meta_title max 60 karakter, meta_description max 155. Keyword stuffing yapma.',
      },
      { role: 'user', content: JSON.stringify(input) },
    ],
    response_format: zodResponseFormat(SeoSchema, 'seo'),
  })
  return completion.choices[0].message.parsed
}
