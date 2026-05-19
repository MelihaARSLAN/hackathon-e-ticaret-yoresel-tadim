import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { getAccessSecret, getRefreshSecret } from './secrets.js'
import { getSecurityConfig } from './config.js'
import type { TokenPayload, UserClaims } from './types.js'

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

function verifySignedToken(token: string, secret: string): Record<string, unknown> | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  if (!payload || !sig) return null
  const expected = sign(payload, secret)
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (typeof data.exp === 'number' && data.exp < Date.now()) return null
    return data
  } catch {
    return null
  }
}

function createSignedToken(data: Record<string, unknown>, secret: string, ttlSec: number): string {
  const exp = Date.now() + ttlSec * 1000
  const jti = randomBytes(12).toString('hex')
  const payload = Buffer.from(JSON.stringify({ ...data, exp, jti })).toString('base64url')
  return `${payload}.${sign(payload, secret)}`
}

export function createAccessToken(claims: UserClaims): string {
  const cfg = getSecurityConfig()
  return createSignedToken(
    { sub: claims.userId, role: claims.role, permissions: claims.permissions, type: 'access' },
    getAccessSecret(),
    cfg.JWT_ACCESS_TTL_SEC,
  )
}

export function verifyAccessToken(token: string): TokenPayload | null {
  const data = verifySignedToken(token, getAccessSecret())
  if (!data || data.type !== 'access') return null
  return {
    userId: String(data.sub),
    role: String(data.role),
    permissions: Array.isArray(data.permissions) ? (data.permissions as string[]) : [],
    jti: String(data.jti),
  }
}

/** Refresh token ayrı secret ile (access leak'te refresh ele geçmez) */
export function createOpaqueRefreshToken(): string {
  return randomBytes(48).toString('base64url')
}

export function getRefreshTtlSeconds(): number {
  return getSecurityConfig().JWT_REFRESH_TTL_SEC
}
