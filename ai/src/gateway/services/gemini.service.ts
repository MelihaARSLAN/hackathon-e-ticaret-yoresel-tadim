import { GoogleGenerativeAI, type GenerativeModel } from '@google/generative-ai'
import { env, requireGeminiKey } from '../config/env.js'
import { withRetry } from '../utils/retry.js'
import { logger } from '../utils/logger.js'

let client: GoogleGenerativeAI | null = null

function getClient(): GoogleGenerativeAI {
  if (!client) client = new GoogleGenerativeAI(requireGeminiKey())
  return client
}

export function getChatModel(systemInstruction?: string): GenerativeModel {
  return getClient().getGenerativeModel({
    model: env.GEMINI_CHAT_MODEL,
    systemInstruction,
    generationConfig: {
      maxOutputTokens: env.GEMINI_MAX_OUTPUT_TOKENS,
      temperature: 0.55,
    },
  })
}

export function isGeminiConfigured(): boolean {
  return Boolean(env.GEMINI_API_KEY?.trim())
}

export async function generateText(
  prompt: string,
  systemInstruction?: string,
): Promise<string> {
  const model = getChatModel(systemInstruction)
  const result = await withRetry(
    () => model.generateContent(prompt),
    { label: 'gemini-generate' },
  )
  return result.response.text()
}

export async function generateJson<T>(
  prompt: string,
  systemInstruction: string,
): Promise<T> {
  const model = getChatModel(
    `${systemInstruction}\nYanıtı yalnızca geçerli JSON olarak ver, markdown kullanma.`,
  )
  const result = await withRetry(
    () => model.generateContent(prompt),
    { label: 'gemini-json' },
  )
  const text = result.response.text().trim()
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Invalid JSON from Gemini')
  return JSON.parse(jsonMatch[0]) as T
}

export type StreamChunkCallback = (text: string) => void

export async function streamChat(params: {
  systemInstruction: string
  history: { role: 'user' | 'model'; parts: { text: string }[] }[]
  userMessage: string
  onChunk: StreamChunkCallback
}): Promise<string> {
  const model = getChatModel(params.systemInstruction)
  const chat = model.startChat({ history: params.history })

  let full = ''
  const streamResult = await withRetry(
    () => chat.sendMessageStream(params.userMessage),
    { label: 'gemini-stream' },
  )

  for await (const chunk of streamResult.stream) {
    const text = chunk.text()
    if (text) {
      full += text
      params.onChunk(text)
    }
  }
  return full
}

export function fallbackAssistantMessage(reason: string): string {
  logger.warn('Gemini fallback', { reason })
  return (
    'Şu an AI servisimiz yoğun. Yine de size yardımcı olabilirim: ' +
    'arama kutusuna "kahvaltılık doğal ürünler" yazabilir veya ana sayfadaki **Yöresel Tadım Kutusu** ile kişisel seçim oluşturabilirsiniz.'
  )
}
