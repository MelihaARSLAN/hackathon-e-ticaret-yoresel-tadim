import rateLimit from 'express-rate-limit'
import { getSecurityConfig } from './config.js'

/** DDoS / brute force — katmanlı rate limit */
export const globalLimiter = rateLimit({
  windowMs: 60_000,
  max: () => getSecurityConfig().GLOBAL_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'RATE_LIMIT', message: 'Too many requests' },
  skip: (req) => req.path === '/api/health',
})

export const authLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: () => getSecurityConfig().AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AUTH_RATE_LIMIT', message: 'Too many login attempts' },
})

export const paymentLimiter = rateLimit({
  windowMs: 60_000,
  max: () => getSecurityConfig().PAYMENT_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'PAYMENT_RATE_LIMIT' },
})

/** Burst koruması — kısa pencerede ani trafik */
export const burstLimiter = rateLimit({
  windowMs: 10_000,
  max: () => getSecurityConfig().DDOS_BURST_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'BURST_LIMIT', message: 'Traffic spike detected' },
})
