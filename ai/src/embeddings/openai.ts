import OpenAI from 'openai'
import { config } from '../config.js'

const client = new OpenAI({ apiKey: config.openaiApiKey })

/** Tek metin veya batch embedding — Pinecone upsert için */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const input = texts.map((t) => t.replace(/\s+/g, ' ').trim().slice(0, 8000))
  const res = await client.embeddings.create({
    model: config.embedModel,
    input,
  })
  return res.data.sort((a, b) => a.index - b.index).map((d) => d.embedding)
}

export async function embedQuery(text: string): Promise<number[]> {
  const [vec] = await embedTexts([text])
  return vec
}

/** Cosine similarity (normalize edilmiş vektörlerde dot product) */
export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9)
}
