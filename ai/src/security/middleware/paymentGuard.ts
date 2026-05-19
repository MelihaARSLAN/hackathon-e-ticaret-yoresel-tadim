import type { Request, Response, NextFunction } from 'express'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { getPaymentSecret } from '../secrets.js'
import { writeAuditLog } from '../auditLog.js'

export interface PaymentIntentBody {
  orderId: string
  amount: number
  currency?: string
  idempotencyKey: string
  timestamp: number
  signature?: string
}

const usedIdempotencyKeys = new Set<string>()
const MAX_IDEMPOTENCY_CACHE = 50_000

function signPaymentPayload(body: Omit<PaymentIntentBody, 'signature'>): string {
  const canonical = `${body.orderId}|${body.amount}|${body.currency ?? 'TRY'}|${body.idempotencyKey}|${body.timestamp}`
  return createHmac('sha256', getPaymentSecret()).update(canonical).digest('hex')
}

/** Sahte ödeme isteği — HMAC + idempotency + amount doğrulama */
export function paymentGuardMiddleware(req: Request, res: Response, next: NextFunction): void {
  const body = req.body as PaymentIntentBody

  if (!body?.orderId || typeof body.amount !== 'number' || !body.idempotencyKey) {
    res.status(400).json({ error: 'INVALID_PAYMENT_PAYLOAD' })
    return
  }

  if (body.amount <= 0 || body.amount > 1_000_000) {
    res.status(400).json({ error: 'INVALID_AMOUNT' })
    return
  }

  const now = Date.now()
  if (!body.timestamp || Math.abs(now - body.timestamp) > 300_000) {
    res.status(400).json({ error: 'PAYMENT_TIMESTAMP_EXPIRED' })
    return
  }

  const expected = signPaymentPayload({
    orderId: body.orderId,
    amount: body.amount,
    currency: body.currency,
    idempotencyKey: body.idempotencyKey,
    timestamp: body.timestamp,
  })

  if (!body.signature) {
    res.status(401).json({ error: 'PAYMENT_SIGNATURE_REQUIRED' })
    return
  }

  try {
    const a = Buffer.from(body.signature, 'hex')
    const b = Buffer.from(expected, 'hex')
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      writeAuditLog({
        action: 'payment.signature_failed',
        entitySchema: 'commerce',
        entityTable: 'payments',
        entityId: body.orderId,
        newData: { amount: body.amount },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      })
      res.status(401).json({ error: 'PAYMENT_SIGNATURE_INVALID' })
      return
    }
  } catch {
    res.status(401).json({ error: 'PAYMENT_SIGNATURE_INVALID' })
    return
  }

  if (usedIdempotencyKeys.has(body.idempotencyKey)) {
    res.status(409).json({ error: 'DUPLICATE_PAYMENT' })
    return
  }

  usedIdempotencyKeys.add(body.idempotencyKey)
  if (usedIdempotencyKeys.size > MAX_IDEMPOTENCY_CACHE) {
    const first = usedIdempotencyKeys.values().next().value
    if (first) usedIdempotencyKeys.delete(first)
  }

  writeAuditLog({
    action: 'payment.authorized',
    entitySchema: 'commerce',
    entityTable: 'payments',
    entityId: body.orderId,
    newData: { amount: body.amount, idempotencyKey: body.idempotencyKey },
    ipAddress: req.ip,
  })

  next()
}

export { signPaymentPayload }
