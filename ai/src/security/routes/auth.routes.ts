import { Router } from 'express'
import { z } from 'zod'
import { authLimiter } from '../rateLimits.js'
import { createAccessToken } from '../jwt.service.js'
import { issueRefreshSession, rotateRefreshToken, revokeFamily, revokeAllForUser } from '../refreshTokenStore.js'
import { resolvePermissions } from '../rbac.js'
import type { Role } from '../types.js'
import { writeAuditLog } from '../auditLog.js'
import type { Request, Response } from 'express'

const DEMO_USERS: Record<string, { password: string; userId: string; role: Role }> = {
  'user@yoreseltadim.com': { password: 'demo1234', userId: 'u-demo-1', role: 'customer' },
  'seller@yoreseltadim.com': { password: 'seller123', userId: 'sel-1', role: 'seller_admin' },
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const authSecurityRouter = Router()

authSecurityRouter.post('/login', authLimiter, (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'INVALID_PAYLOAD' })
    return
  }

  const entry = DEMO_USERS[parsed.data.email.toLowerCase()]
  if (!entry || entry.password !== parsed.data.password) {
    writeAuditLog({
      action: 'auth.login_failed',
      entitySchema: 'auth',
      entityTable: 'users',
      entityId: 'unknown',
      ipAddress: req.ip,
    })
    res.status(401).json({ error: 'INVALID_CREDENTIALS' })
    return
  }

  const permissions = resolvePermissions(entry.role)
  const accessToken = createAccessToken({ userId: entry.userId, role: entry.role, permissions })
  const { token: refreshToken, familyId } = issueRefreshSession(entry.userId)

  writeAuditLog({
    actorUserId: entry.userId,
    action: 'auth.login_success',
    entitySchema: 'auth',
    entityTable: 'users',
    entityId: entry.userId,
    ipAddress: req.ip,
  })

  res.json({
    accessToken,
    refreshToken,
    familyId,
    expiresIn: 900,
    tokenType: 'Bearer',
    user: { id: entry.userId, role: entry.role, permissions },
  })
})

authSecurityRouter.post('/refresh', authLimiter, (req: Request, res: Response) => {
  const refreshToken = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : null
  if (!refreshToken) {
    res.status(400).json({ error: 'REFRESH_TOKEN_REQUIRED' })
    return
  }

  const result = rotateRefreshToken(refreshToken)
  if (result === 'reuse_detected') {
    writeAuditLog({
      action: 'auth.refresh_token_reuse',
      entitySchema: 'auth',
      entityTable: 'refresh_tokens',
      entityId: 'reuse',
      ipAddress: req.ip,
    })
    res.status(401).json({ error: 'TOKEN_REUSE_DETECTED', message: 'All sessions revoked' })
    return
  }
  if (!result) {
    res.status(401).json({ error: 'REFRESH_INVALID' })
    return
  }

  const user = Object.values(DEMO_USERS).find((u) => u.userId === result.accessUserId)
  if (!user) {
    res.status(401).json({ error: 'USER_NOT_FOUND' })
    return
  }

  const permissions = resolvePermissions(user.role)
  const accessToken = createAccessToken({ userId: user.userId, role: user.role, permissions })

  res.json({
    accessToken,
    refreshToken: result.newRefreshToken,
    familyId: result.familyId,
    expiresIn: 900,
  })
})

authSecurityRouter.post('/logout', (req: Request, res: Response) => {
  const familyId = typeof req.body?.familyId === 'string' ? req.body.familyId : null
  const userId = typeof req.body?.userId === 'string' ? req.body.userId : null
  if (familyId) revokeFamily(familyId)
  if (userId) revokeAllForUser(userId)
  res.json({ ok: true })
})
