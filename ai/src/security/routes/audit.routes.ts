import { Router } from 'express'
import { queryAuditLogs } from '../auditLog.js'
import { jwtAuthMiddleware } from '../middleware/authJwt.js'
import type { Response } from 'express'
import type { SecureRequest } from '../middleware/authJwt.js'

export const auditRouter = Router()

auditRouter.get('/logs', jwtAuthMiddleware, (_req: SecureRequest, res: Response) => {
  res.json({ items: queryAuditLogs(100) })
})
