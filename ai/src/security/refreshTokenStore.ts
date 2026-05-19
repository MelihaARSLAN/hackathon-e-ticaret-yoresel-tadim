import { createHash } from 'node:crypto'
import { generateSecureToken } from './secrets.js'

export interface RefreshSession {
  userId: string
  familyId: string
  tokenHash: string
  expiresAt: number
  rotatedAt?: number
}

/** Production: Redis HASH refresh:{familyId} */
const sessions = new Map<string, RefreshSession>()
const byTokenHash = new Map<string, string>()

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function issueRefreshSession(userId: string, familyId?: string): { token: string; familyId: string } {
  const token = generateSecureToken(48)
  const fid = familyId ?? generateSecureToken(16)
  const tokenHash = hashRefreshToken(token)
  const expiresAt = Date.now() + (getRefreshTtlSec() * 1000)

  sessions.set(fid, { userId, familyId: fid, tokenHash, expiresAt })
  byTokenHash.set(tokenHash, fid)
  return { token, familyId: fid }
}

function getRefreshTtlSec(): number {
  return Number(process.env.JWT_REFRESH_TTL_SEC) || 604_800
}

/**
 * Refresh token rotation — eski token tek kullanımlık.
 * Reuse tespit edilirse tüm family iptal (token theft).
 */
export function rotateRefreshToken(
  presentedToken: string,
): { accessUserId: string; newRefreshToken: string; familyId: string } | 'reuse_detected' | null {
  const tokenHash = hashRefreshToken(presentedToken)
  const familyId = byTokenHash.get(tokenHash)
  if (!familyId) return null

  const session = sessions.get(familyId)
  if (!session || session.expiresAt < Date.now()) {
    revokeFamily(familyId)
    return null
  }

  if (session.tokenHash !== tokenHash) {
    revokeFamily(familyId)
    return 'reuse_detected'
  }

  if (session.rotatedAt && Date.now() - session.rotatedAt < 5000) {
    return 'reuse_detected'
  }

  session.rotatedAt = Date.now()
  byTokenHash.delete(tokenHash)

  const { token: newRefreshToken } = issueRefreshSession(session.userId, familyId)
  return { accessUserId: session.userId, newRefreshToken, familyId }
}

export function revokeFamily(familyId: string): void {
  const s = sessions.get(familyId)
  if (s) byTokenHash.delete(s.tokenHash)
  sessions.delete(familyId)
}

export function revokeAllForUser(userId: string): void {
  for (const [fid, s] of sessions) {
    if (s.userId === userId) revokeFamily(fid)
  }
}
