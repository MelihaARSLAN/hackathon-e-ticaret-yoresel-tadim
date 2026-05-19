import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { postChat } from '../controllers/chat.controller.js'
import { postSearch } from '../controllers/search.controller.js'
import { postBox } from '../controllers/box.controller.js'
import { postAdvancedSearch, getAutocomplete } from '../controllers/search.controller.js'
import { env } from '../config/env.js'

const chatLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.CHAT_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many chat requests' },
})

const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
})

export const aiRouter = Router()

aiRouter.post('/chat', chatLimiter, postChat)
aiRouter.post('/search', generalLimiter, postSearch)
aiRouter.post('/box', generalLimiter, postBox)

// Gelişmiş arama motoru
aiRouter.get('/search/autocomplete', generalLimiter, getAutocomplete)
aiRouter.post('/search/advanced', generalLimiter, postAdvancedSearch)
