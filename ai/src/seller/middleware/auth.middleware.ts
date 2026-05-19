import type { Request, Response, NextFunction } from 'express'
import { verifySellerToken } from '../auth.js'
import type { SellerUser } from '../types.js'

export interface SellerRequest extends Request {
  sellerUser?: SellerUser
}

export function requireSellerAuth(req: SellerRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : req.headers['x-seller-token']
  if (typeof token !== 'string' || !token) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  const user = verifySellerToken(token)
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired token' })
    return
  }
  req.sellerUser = user
  next()
}
