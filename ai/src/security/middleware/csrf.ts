import type { Request, Response, NextFunction } from 'express'
import { getCsrfSecret, hmacSign, timingSafeEqualStr } from '../secrets.js'
import { getSecurityConfig } from '../config.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function generateCsrfToken(sessionId: string): string {
  const payload = Buffer.from(JSON.stringify({ sid: sessionId, ts: Date.now() })).toString('base64url')
  return `${payload}.${hmacSign(payload, getCsrfSecret())}`
}

function verifyCsrfToken(token: string, sessionId: string): boolean {
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [payload, sig] = parts
  if (!payload || !sig) return false
  if (!timingSafeEqualStr(sig, hmacSign(payload, getCsrfSecret()))) return false
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (data.sid !== sessionId) return false
    if (Date.now() - data.ts > 3_600_000) return false
    return true
  } catch {
    return false
  }
}

const CSRF_SKIP_PREFIXES = ['/api/auth', '/api/admin', '/api/seller', '/api/ai', '/api/health', '/api/v1']

/** Header tabanlı CSRF — SPA: x-session-id + x-csrf-token */
export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (req.headers.authorization?.startsWith('Bearer ')) {
    next()
    return
  }
  if (CSRF_SKIP_PREFIXES.some((p) => req.path.startsWith(p))) {
    next()
    return
  }

  if (SAFE_METHODS.has(req.method)) {
    const sid = req.headers['x-session-id']
    if (typeof sid === 'string') {
      res.setHeader('X-CSRF-Token', generateCsrfToken(sid))
    }
    next()
    return
  }

  const sid = req.headers['x-session-id']
  const headerToken = req.headers['x-csrf-token']

  if (typeof sid !== 'string') {
    res.status(403).json({ error: 'CSRF_MISSING_SESSION' })
    return
  }

  const token = typeof headerToken === 'string' ? headerToken : undefined
  if (typeof token !== 'string' || !verifyCsrfToken(token, sid)) {
    res.status(403).json({ error: 'CSRF_INVALID' })
    return
  }

  const origin = req.headers.origin
  const allowed = getSecurityConfig().TRUSTED_ORIGINS.split(',').map((o) => o.trim())
  if (origin && !allowed.includes(origin)) {
    res.status(403).json({ error: 'CSRF_ORIGIN_MISMATCH' })
    return
  }

  next()
}

export { generateCsrfToken }
