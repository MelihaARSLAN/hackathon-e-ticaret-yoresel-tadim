import { createApp } from './app.js'
import { env } from './config/env.js'
import { logger } from './utils/logger.js'
import { getCatalog } from './services/catalog.service.js'
import { buildSearchIndex } from '../search/index.js'

async function main() {
  await getCatalog()
  await buildSearchIndex()
  const app = createApp()
  app.listen(env.AI_PORT, () => {
    logger.info('AI Gateway started', {
      port: env.AI_PORT,
      gemini: Boolean(env.GEMINI_API_KEY),
      model: env.GEMINI_CHAT_MODEL,
    })
  })
}

main().catch((e) => {
  logger.error('Failed to start gateway', { err: String(e) })
  process.exit(1)
})
