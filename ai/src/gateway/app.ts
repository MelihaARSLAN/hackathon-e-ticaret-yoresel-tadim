import express from 'express'
import cors from 'cors'
import { env } from './config/env.js'
import { applySecurityStack } from '../security/applySecurity.js'
import { csrfProtection } from '../security/middleware/csrf.js'
import { authSecurityRouter } from '../security/routes/auth.routes.js'
import { paymentSecurityRouter } from '../security/routes/payment.routes.js'
import { auditRouter } from '../security/routes/audit.routes.js'
import { aiRouter } from './routes/ai.routes.js'
import { adminRouter } from '../admin/routes/admin.routes.js'
import { sellerRouter } from '../seller/routes/seller.routes.js'
import { errorHandler } from './middleware/errorHandler.js'
import { requestLogger } from './middleware/requestLogger.js'
import { requestTimeout } from './middleware/timeout.js'
import { isGeminiConfigured } from './services/gemini.service.js'

export function createApp() {
  const app = express()

  applySecurityStack(app)

  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '256kb' }))
  app.use(csrfProtection)
  app.use(requestLogger)
  app.use(requestTimeout)

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'yoresel-ai-gateway',
      gemini: isGeminiConfigured(),
      admin: true,
      seller: true,
      security: true,
      version: '3.0.0',
    })
  })

  app.use('/api/ai', aiRouter)
  app.use('/api/v1/ai', aiRouter)
  app.use('/api/admin', adminRouter)
  app.use('/api/seller', sellerRouter)
  app.use('/api/auth', authSecurityRouter)
  app.use('/api/payments', paymentSecurityRouter)
  app.use('/api/audit', auditRouter)

  app.use(errorHandler)
  return app
}
