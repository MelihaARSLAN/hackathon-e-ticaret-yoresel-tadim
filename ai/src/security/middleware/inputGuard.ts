import type { Request, Response, NextFunction } from 'express'
import { deepSanitize } from '../sanitize.js'

export function inputGuardMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    if (req.body && typeof req.body === 'object') {
      req.body = deepSanitize(req.body)
    }
    if (req.query && typeof req.query === 'object') {
      req.query = deepSanitize(req.query) as typeof req.query
    }
    next()
  } catch {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'Potentially malicious input blocked' })
  }
}
