import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'

export function requestTimeout(req: Request, res: Response, next: NextFunction) {
  const timer = setTimeout(() => {
    if (!res.headersSent) {
      res.status(504).json({ error: 'Request timeout' })
    }
  }, env.REQUEST_TIMEOUT_MS)

  res.on('finish', () => clearTimeout(timer))
  res.on('close', () => clearTimeout(timer))
  next()
}
