import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../auth.js'
import type { AdminUser, Permission } from '../types.js'
import { hasPermission } from '../permissions.js'

export interface AdminRequest extends Request {
  adminUser?: AdminUser
}

export function requireAdminAuth(req: AdminRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : req.headers['x-admin-token']
  if (typeof token !== 'string' || !token) {
    res.status(401).json({ error: 'Unauthorized', message: 'Admin token required' })
    return
  }
  const user = verifyToken(token)
  if (!user) {
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token' })
    return
  }
  req.adminUser = user
  next()
}

export function requirePermission(permission: Permission) {
  return (req: AdminRequest, res: Response, next: NextFunction): void => {
    if (!req.adminUser) {
      res.status(401).json({ error: 'Unauthorized' })
      return
    }
    if (!hasPermission(req.adminUser.permissions, permission)) {
      res.status(403).json({ error: 'Forbidden', message: `Missing permission: ${permission}` })
      return
    }
    next()
  }
}
