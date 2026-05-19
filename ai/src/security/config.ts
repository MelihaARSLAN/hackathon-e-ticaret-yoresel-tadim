import { z } from 'zod'

const securitySchema = z.object({
  JWT_ACCESS_SECRET: z.string().min(32).optional(),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),
  JWT_ACCESS_TTL_SEC: z.coerce.number().default(900),
  JWT_REFRESH_TTL_SEC: z.coerce.number().default(604_800),
  CSRF_SECRET: z.string().min(16).optional(),
  PAYMENT_HMAC_SECRET: z.string().min(32).optional(),
  TRUSTED_ORIGINS: z.string().default('http://localhost:5173,http://localhost:5175'),
  GLOBAL_RATE_LIMIT_MAX: z.coerce.number().default(200),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().default(10),
  PAYMENT_RATE_LIMIT_MAX: z.coerce.number().default(20),
  DDOS_BURST_MAX: z.coerce.number().default(50),
  BOT_SCORE_THRESHOLD: z.coerce.number().default(0.7),
  WAF_ENABLED: z.coerce.boolean().default(true),
  AUDIT_LOG_ENABLED: z.coerce.boolean().default(true),
})

export type SecurityConfig = z.infer<typeof securitySchema>

let cached: SecurityConfig | null = null

export function getSecurityConfig(): SecurityConfig {
  if (!cached) {
    const parsed = securitySchema.safeParse(process.env)
    if (!parsed.success) {
      console.warn('[security] env validation warnings:', parsed.error.flatten().fieldErrors)
    }
    cached = parsed.success ? parsed.data : securitySchema.parse({})
  }
  return cached
}

/** Production'da zorunlu secret kontrolü */
export function assertProductionSecrets(): void {
  if (process.env.NODE_ENV !== 'production') return
  const cfg = getSecurityConfig()
  if (!cfg.JWT_ACCESS_SECRET || !cfg.JWT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET required in production')
  }
}
