import { Router } from 'express'
import { paymentLimiter } from '../rateLimits.js'
import { paymentGuardMiddleware, signPaymentPayload } from '../middleware/paymentGuard.js'
import { jwtAuthMiddleware, requirePermission } from '../middleware/authJwt.js'
import { auditMiddleware } from '../middleware/auditMiddleware.js'
import type { Request, Response } from 'express'

export const paymentSecurityRouter = Router()

/** İmza oluşturma — yalnızca authenticated client (checkout servisi) */
paymentSecurityRouter.post(
  '/sign-intent',
  paymentLimiter,
  jwtAuthMiddleware,
  requirePermission('orders.own'),
  auditMiddleware,
  (req: Request, res: Response) => {
    const { orderId, amount, currency, idempotencyKey } = req.body ?? {}
    const timestamp = Date.now()
    const signature = signPaymentPayload({
      orderId,
      amount,
      currency: currency ?? 'TRY',
      idempotencyKey,
      timestamp,
    })
    res.json({ orderId, amount, currency: currency ?? 'TRY', idempotencyKey, timestamp, signature })
  },
)

/** Ödeme işleme — HMAC doğrulamalı */
paymentSecurityRouter.post(
  '/charge',
  paymentLimiter,
  jwtAuthMiddleware,
  paymentGuardMiddleware,
  auditMiddleware,
  (_req: Request, res: Response) => {
    res.json({ ok: true, status: 'authorized', message: 'Payment validated (demo)' })
  },
)
