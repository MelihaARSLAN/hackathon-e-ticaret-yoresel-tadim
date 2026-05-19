import type { Request, Response, NextFunction } from 'express'
import { writeAuditLog } from '../auditLog.js'
import type { SecureRequest } from './authJwt.js'

const AUDIT_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export function auditMiddleware(req: SecureRequest, res: Response, next: NextFunction): void {
  if (!AUDIT_METHODS.has(req.method)) {
    next()
    return
  }

  const start = Date.now()
  res.on('finish', () => {
    if (res.statusCode >= 400) return
    writeAuditLog({
      actorUserId: req.auth?.userId,
      action: `${req.method.toLowerCase()}.${req.path.replace(/\//g, '.')}`,
      entitySchema: 'api',
      entityTable: req.baseUrl || 'gateway',
      entityId: req.params.id ?? 'n/a',
      newData: { statusCode: res.statusCode, durationMs: Date.now() - start },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    })
  })
  next()
}
