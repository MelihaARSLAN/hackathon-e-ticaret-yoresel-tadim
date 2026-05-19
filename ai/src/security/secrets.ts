import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { getSecurityConfig } from './config.js'

const DEV_ACCESS = 'dev-only-access-secret-min-32-chars!!'
const DEV_REFRESH = 'dev-only-refresh-secret-min-32-chars!'
const DEV_PAYMENT = 'dev-only-payment-hmac-secret-32ch!'
const DEV_CSRF = 'dev-csrf-secret-key'

export function getAccessSecret(): string {
  return getSecurityConfig().JWT_ACCESS_SECRET ?? DEV_ACCESS
}

export function getRefreshSecret(): string {
  return getSecurityConfig().JWT_REFRESH_SECRET ?? DEV_REFRESH
}

export function getPaymentSecret(): string {
  return getSecurityConfig().PAYMENT_HMAC_SECRET ?? DEV_PAYMENT
}

export function getCsrfSecret(): string {
  return getSecurityConfig().CSRF_SECRET ?? DEV_CSRF
}

export function generateSecureToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url')
}

export function hmacSign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}
