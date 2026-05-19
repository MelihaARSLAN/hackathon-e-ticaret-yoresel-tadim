import type { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../jwt.service.js'
import type { TokenPayload } from '../types.js'
import { hasPermission } from '../rbac.js'

export interface SecureRequest extends Request {
  auth?: TokenPayload
}

export function jwtAuthMiddleware(req: SecureRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    res.status(401).json({ error: 'UNAUTHORIZED' })
    return
  }
  const payload = verifyAccessToken(token)
  if (!payload) {
    res.status(401).json({ error: 'TOKEN_INVALID_OR_EXPIRED' })
    return
  }
  req.auth = payload
  next()
}

export function requirePermission(permission: string) {
  return (req: SecureRequest, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'UNAUTHORIZED' })
      return
    }
    if (!hasPermission(req.auth.permissions, permission)) {
      res.status(403).json({ error: 'FORBIDDEN', permission })
      return
    }
    next()
  }
}

/** Token theft mitigation — HttpOnly cookie önerisi dokümanda */
export const TOKEN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: 900_000,
}
