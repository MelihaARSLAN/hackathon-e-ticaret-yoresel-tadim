import type { Request, Response, NextFunction } from 'express'
import { getSecurityConfig } from '../config.js'

const ipScores = new Map<string, { score: number; lastSeen: number }>()

function botScore(req: Request): number {
  let score = 0
  const ua = (req.headers['user-agent'] ?? '').toLowerCase()

  if (!ua || ua.length < 10) score += 0.4
  if (/bot|crawler|spider|headless|phantom|selenium/i.test(ua)) score += 0.5
  if (!req.headers['accept-language']) score += 0.15
  if (!req.headers.accept) score += 0.1
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') score -= 0.1

  const ip = req.ip ?? 'unknown'
  const hist = ipScores.get(ip)
  if (hist && Date.now() - hist.lastSeen < 60_000 && hist.score > 0.5) score += 0.2

  return Math.min(1, Math.max(0, score))
}

export function botDetectionMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (req.path === '/api/health' || req.method === 'OPTIONS') {
    next()
    return
  }

  const score = botScore(req)
  const ip = req.ip ?? 'unknown'
  ipScores.set(ip, { score, lastSeen: Date.now() })

  if (score >= getSecurityConfig().BOT_SCORE_THRESHOLD) {
    res.status(429).json({
      error: 'BOT_DETECTED',
      message: 'Automated traffic detected. Complete CAPTCHA or use official app.',
    })
    return
  }

  res.setHeader('X-Bot-Score', score.toFixed(2))
  next()
}
