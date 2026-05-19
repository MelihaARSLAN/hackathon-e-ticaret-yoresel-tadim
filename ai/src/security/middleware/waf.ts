import type { Request, Response, NextFunction } from 'express'
import { getSecurityConfig } from '../config.js'

/** Basit WAF — production'da Cloudflare/AWS WAF önünde */
const BLOCK_PATTERNS = [
  /\.\.\//,
  /%2e%2e%2f/i,
  /\/etc\/passwd/i,
  /proc\/self/i,
  /base64_decode/i,
  /eval\s*\(/i,
  /<\?php/i,
  /union.*select/i,
  /concat\s*\(/i,
  /wget\s+/i,
  /curl\s+/i,
]

const BLOCKED_USER_AGENTS = [/sqlmap/i, /nikto/i, /nmap/i, /masscan/i, /zgrab/i]

export function wafMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!getSecurityConfig().WAF_ENABLED) {
    next()
    return
  }

  const target = `${req.path}?${JSON.stringify(req.query)}${JSON.stringify(req.body ?? {})}`
  if (BLOCK_PATTERNS.some((p) => p.test(target))) {
    res.status(403).json({ error: 'WAF_BLOCKED', message: 'Request blocked by security policy' })
    return
  }

  const ua = req.headers['user-agent'] ?? ''
  if (BLOCKED_USER_AGENTS.some((p) => p.test(ua))) {
    res.status(403).json({ error: 'WAF_BLOCKED' })
    return
  }

  next()
}
