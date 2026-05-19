import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config()

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  AI_PORT: z.coerce.number().default(3001),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_CHAT_MODEL: z.string().default('gemini-2.0-flash'),
  GEMINI_MAX_OUTPUT_TOKENS: z.coerce.number().default(1024),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().default(40),
  CHAT_RATE_LIMIT_MAX: z.coerce.number().default(20),
  REQUEST_TIMEOUT_MS: z.coerce.number().default(30_000),
  MEMORY_TTL_MS: z.coerce.number().default(3_600_000),
  MEMORY_MAX_MESSAGES: z.coerce.number().default(24),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment:', parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data

export function requireGeminiKey(): string {
  if (!env.GEMINI_API_KEY?.trim()) {
    throw new Error('GEMINI_API_KEY is not configured on the server')
  }
  return env.GEMINI_API_KEY
}
