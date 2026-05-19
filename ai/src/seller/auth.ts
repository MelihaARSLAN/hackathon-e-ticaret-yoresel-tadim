import { createHmac, timingSafeEqual } from 'node:crypto'
import type { SellerUser } from './types.js'
import { DEMO_SELLER, sellerStore } from './store.js'

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000

function getSecret(): string {
  return process.env.SELLER_JWT_SECRET ?? process.env.ADMIN_JWT_SECRET ?? 'yoresel-seller-dev-secret'
}

function sign(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url')
}

export function createSellerToken(user: SellerUser): string {
  const exp = Date.now() + TOKEN_TTL_MS
  const payload = Buffer.from(JSON.stringify({ sub: user.id, sellerId: user.sellerId, exp })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

export function verifySellerToken(token: string): SellerUser | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  if (!payload || !sig) return null
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(sign(payload))
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub: string; exp: number }
    if (data.exp < Date.now()) return null
    return sellerStore.sessions.get(data.sub) ?? null
  } catch {
    return null
  }
}

export function sellerLogin(email: string, password: string): { token: string; user: SellerUser } | null {
  if (email.toLowerCase() !== DEMO_SELLER.email || password !== DEMO_SELLER.password) return null
  const user = DEMO_SELLER.user
  const token = createSellerToken(user)
  sellerStore.sessions.set(user.id, user)
  return { token, user }
}

export function sellerLogout(userId: string): void {
  sellerStore.sessions.delete(userId)
}
