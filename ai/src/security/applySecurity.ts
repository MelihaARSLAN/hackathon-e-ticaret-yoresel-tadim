import type { Express } from 'express'
import helmet from 'helmet'
import { wafMiddleware } from './middleware/waf.js'
import { botDetectionMiddleware } from './middleware/botDetection.js'
import { inputGuardMiddleware } from './middleware/inputGuard.js'
import { burstLimiter, globalLimiter } from './rateLimits.js'
import { assertProductionSecrets } from './config.js'

/**
 * Enterprise güvenlik katmanı — tüm API'ye uygulanır.
 * Sıra önemli: önce koruma, sonra iş mantığı.
 */
export function applySecurityStack(app: Express): void {
  assertProductionSecrets()

  app.set('trust proxy', 1)

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          frameSrc: ["'none'"],
          objectSrc: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  )

  app.use(burstLimiter)
  app.use(globalLimiter)
  app.use(wafMiddleware)
  app.use(botDetectionMiddleware)
  app.use(inputGuardMiddleware)
}
