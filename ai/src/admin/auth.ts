import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { AdminUser } from './types.js'
import { ROLE_PERMISSIONS } from './permissions.js'
import { DEMO_ADMINS, adminStore } from './store.js'

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000

function getSecret(): string {
  return process.env.ADMIN_JWT_SECRET ?? 'yoresel-dev-admin-secret-change-in-production'
}

function sign(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url')
}

export function createToken(user: AdminUser): string {
  const exp = Date.now() + TOKEN_TTL_MS
  const payload = Buffer.from(JSON.stringify({ sub: user.id, exp })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

export function verifyToken(token: string): AdminUser | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  if (!payload || !sig) return null
  const expected = sign(payload)
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  } catch {
    return null
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub: string; exp: number }
    if (data.exp < Date.now()) return null
    const session = adminStore.sessions.get(data.sub)
    return session ?? null
  } catch {
    return null
  }
}

export function login(email: string, password: string): { token: string; user: AdminUser } | null {
  const entry = DEMO_ADMINS[email.toLowerCase()]
  if (!entry || entry.password !== password) return null
  const user: AdminUser = {
    ...entry.user,
    permissions: ROLE_PERMISSIONS[entry.user.role],
  }
  const token = createToken(user)
  adminStore.sessions.set(user.id, user)
  return { token, user }
}

export function logout(userId: string): void {
  adminStore.sessions.delete(userId)
}

export function createSessionId(): string {
  return randomBytes(16).toString('hex')
}
